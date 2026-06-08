/**
 * AppController — Main application orchestrator
 */
import { logOutput } from '../services/Utils.js';

export class AppController {
  constructor(deps) {
    Object.assign(this, deps);
    this.sidebarVisible = true;
    this.aiPanelVisible = false;
  }

  async init() {
    await this.settingsModel.load();
    this.themeService.init();
    this.aiController.configureProvider(this.settingsModel.getAll());

    await this.editorController.init();
    this.aiController.init();
    this.terminalController.bindPanelTabs();

    await this._loadRecentProjects();
    this._bindWelcomeEvents();
    this._bindActivityBar();
    this._bindMenuEvents();
    this._bindKeyboardShortcuts();
    this._setupCommandPalette();
    this._bindSidebarActions();
    this._bindStatusBar();

    logOutput('GV-Code initialized');
  }

  async _loadRecentProjects() {
    const projects = await this.fs.getRecentProjects();
    this.welcomeView.renderRecentProjects(projects);
  }

  _bindWelcomeEvents() {
    this.welcomeView.onOpenFolder(async () => {
      await this.openProject();
    });

    this.welcomeView.onNewFile(async () => {
      const filePath = await window.gvCode.saveFileDialog('untitled.js');
      if (filePath) {
        await window.gvCode.createFile(filePath, '');
        this._enterIDE(null);
        await this.editorController.openFile(filePath);
      }
    });

    this.welcomeView.onRecentClick(async (path) => {
      await this.fs.openFolderPath(path);
      this._enterIDE(path);
    });
  }

  async openProject() {
    const folderPath = await this.fs.openFolder();
    if (folderPath) {
      this._enterIDE(folderPath);
    }
  }

  _enterIDE(folderPath) {
    this.welcomeView.hide();
    document.getElementById('app').classList.remove('hidden');

    if (folderPath) {
      this.explorerController.renderTree();
      this.gitService.refresh(folderPath);
      this.statusBarView.setBranch('');
      logOutput(`Opened project: ${folderPath}`);
    }
  }

  _bindActivityBar() {
    this.activityBarView.onPanelSwitch((panel) => {
      if (panel === 'ai') {
        this.aiPanelVisible = !this.aiPanelVisible;
        this.aiController.toggle(this.aiPanelVisible);
        return;
      }

      this.aiPanelVisible = false;
      this.aiController.hide();
      this.sidebarVisible = true;
      this.sidebarView.toggle(true);

      switch (panel) {
        case 'explorer':
          this.explorerController.renderTree();
          break;
        case 'search':
          this.sidebarView.renderSearchPanel((query) => this._searchFiles(query));
          break;
        case 'git':
          this.sidebarView.renderGitPanel(
            this.gitService.status,
            this.gitService,
            (filePath) => {
              const fullPath = `${this.fileModel.rootPath}/${filePath}`;
              this.editorController.openFile(fullPath);
            },
            () => this.gitService.init(this.fileModel.rootPath)
          );
          this.gitService.subscribe((status) => {
            this.statusBarView.setBranch(status.branch);
            if (this.activityBarView.activePanel === 'git') {
              this.sidebarView.renderGitPanel(
                status,
                this.gitService,
                (fp) => this.editorController.openFile(`${this.fileModel.rootPath}/${fp}`),
                () => this.gitService.init(this.fileModel.rootPath)
              );
            }
          });
          break;
        case 'extensions':
          this.sidebarView.renderExtensionsPanel(this.extensionModel);
          this.extensionModel.subscribe(() => {
            if (this.activityBarView.activePanel === 'extensions') {
              this.sidebarView.renderExtensionsPanel(this.extensionModel);
            }
          });
          break;
        case 'settings':
          this.sidebarView.renderSettingsPanel(
            this.settingsModel,
            this.themeModel,
            (key, value) => this._handleSettingChange(key, value)
          );
          break;
      }
    });
  }

  _handleSettingChange(key, value) {
    this.settingsModel.set(key, value);

    if (key === 'theme') {
      this.themeService.apply(value);
    }
    if (key === 'aiProvider' || key === 'aiApiKey' || key === 'aiModel') {
      this.aiController.configureProvider(this.settingsModel.getAll());
    }
    if (key === 'terminalTheme') {
      localStorage.setItem('gv-terminal-theme', value);
    }

    if (this.activityBarView.activePanel === 'settings') {
      this.sidebarView.renderSettingsPanel(
        this.settingsModel,
        this.themeModel,
        (k, v) => this._handleSettingChange(k, v)
      );
    }
  }

  async _searchFiles(query) {
    if (!query || !this.fileModel.rootPath) return;
    const results = document.getElementById('search-results');
    if (!results) return;

    results.innerHTML = '<div class="empty-state">Searching…</div>';
    const matches = await this._searchInDir(this.fileModel.rootPath, query.toLowerCase());
    results.innerHTML = matches.length
      ? matches.map((m) => `
          <div class="search-result-item" data-path="${m.path}" data-line="${m.line}">
            <div class="search-result-file">${m.file}</div>
            <div class="search-result-line">${m.lineNum}: ${m.preview}</div>
          </div>
        `).join('')
      : '<div class="empty-state">No results found</div>';

    results.querySelectorAll('.search-result-item').forEach((item) => {
      item.addEventListener('click', () => this.editorController.openFile(item.dataset.path));
    });
  }

  async _searchInDir(dirPath, query, results = []) {
    if (results.length > 100) return results;
    try {
      const entries = await window.gvCode.readDir(dirPath);
      for (const entry of entries) {
        if (entry.isDirectory && !entry.name.startsWith('.')) {
          await this._searchInDir(entry.path, query, results);
        } else if (entry.isFile) {
          try {
            const content = await window.gvCode.readFile(entry.path);
            const lines = content.split('\n');
            lines.forEach((line, i) => {
              const idx = line.toLowerCase().indexOf(query);
              if (idx !== -1) {
                const preview = line.trim().substring(0, 120).replace(
                  new RegExp(`(${query})`, 'gi'),
                  '<span class="match">$1</span>'
                );
                results.push({
                  path: entry.path,
                  file: entry.name,
                  line: i + 1,
                  lineNum: i + 1,
                  preview
                });
              }
            });
          } catch { /* skip unreadable files */ }
        }
      }
    } catch { /* skip inaccessible dirs */ }
    return results;
  }

  _bindMenuEvents() {
    const menuMap = {
      'menu:open-folder': () => this.openProject(),
      'menu:save': () => this.editorController.saveActiveFile(),
      'menu:save-all': () => this.editorController.saveAll(),
      'menu:close-tab': () => {
        const active = this.tabModel.getActiveTab();
        if (active) this.editorController.closeTab(active.id);
      },
      'menu:find': () => this.editorController.find(),
      'menu:replace': () => this.editorController.replace(),
      'menu:command-palette': () => this.commandPaletteView.show(),
      'menu:toggle-terminal': () => this.terminalController.toggle(),
      'menu:toggle-sidebar': () => {
        this.sidebarVisible = !this.sidebarVisible;
        this.sidebarView.toggle(this.sidebarVisible);
      }
    };

    Object.entries(menuMap).forEach(([channel, handler]) => {
      window.gvCode.onMenu(channel, handler);
    });
  }

  _bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        this.commandPaletteView.show();
      }
      if (mod && e.key === 's' && !e.shiftKey) {
        e.preventDefault();
        this.editorController.saveActiveFile();
      }
      if (mod && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        this.editorController.saveAll();
      }
      if (mod && e.key === 'b') {
        e.preventDefault();
        this.sidebarVisible = !this.sidebarVisible;
        this.sidebarView.toggle(this.sidebarVisible);
      }
      if (mod && e.key === '`') {
        e.preventDefault();
        this.terminalController.toggle();
      }
      if (mod && e.key === 'w') {
        e.preventDefault();
        const active = this.tabModel.getActiveTab();
        if (active) this.editorController.closeTab(active.id);
      }
      if (e.key === 'Escape' && this.commandPaletteView.isVisible()) {
        this.commandPaletteView.hide();
      }
    });
  }

  _setupCommandPalette() {
    const commands = [
      { id: 'open-folder', label: 'Open Folder', category: 'File', shortcut: 'Ctrl+O', action: () => this.openProject() },
      { id: 'save', label: 'Save File', category: 'File', shortcut: 'Ctrl+S', action: () => this.editorController.saveActiveFile() },
      { id: 'save-all', label: 'Save All', category: 'File', shortcut: 'Ctrl+Shift+S', action: () => this.editorController.saveAll() },
      { id: 'close-tab', label: 'Close Editor', category: 'File', shortcut: 'Ctrl+W', action: () => {
        const active = this.tabModel.getActiveTab();
        if (active) this.editorController.closeTab(active.id);
      }},
      { id: 'find', label: 'Find', category: 'Edit', shortcut: 'Ctrl+F', action: () => this.editorController.find() },
      { id: 'replace', label: 'Replace', category: 'Edit', shortcut: 'Ctrl+H', action: () => this.editorController.replace() },
      { id: 'toggle-terminal', label: 'Toggle Terminal', category: 'View', shortcut: 'Ctrl+`', action: () => this.terminalController.toggle() },
      { id: 'toggle-sidebar', label: 'Toggle Sidebar', category: 'View', shortcut: 'Ctrl+B', action: () => {
        this.sidebarVisible = !this.sidebarVisible;
        this.sidebarView.toggle(this.sidebarVisible);
      }},
      { id: 'new-terminal', label: 'New Terminal', category: 'Terminal', action: () => {
        this.terminalController.show();
        this.terminalController.createTerminal(this.fileModel.rootPath);
      }},
      { id: 'zoom-in', label: 'Zoom In', category: 'View', shortcut: 'Ctrl+=', action: () => this.editorController.zoomIn() },
      { id: 'zoom-out', label: 'Zoom Out', category: 'View', shortcut: 'Ctrl+-', action: () => this.editorController.zoomOut() },
      { id: 'zoom-reset', label: 'Reset Zoom', category: 'View', action: () => this.editorController.resetZoom() },
      { id: 'ai-explain', label: 'AI: Explain Code', category: 'AI', action: () => {
        this.aiController.show();
        this.aiController.handleQuickAction('explain');
      }},
      { id: 'ai-fix', label: 'AI: Fix Bugs', category: 'AI', action: () => {
        this.aiController.show();
        this.aiController.handleQuickAction('fix');
      }},
      { id: 'theme-dark', label: 'Theme: GV Purple', category: 'Preferences', action: () => this._handleSettingChange('theme', 'theme-gv-purple') },
      { id: 'theme-light', label: 'Theme: Light', category: 'Preferences', action: () => this._handleSettingChange('theme', 'theme-light') },
      { id: 'new-file', label: 'New File', category: 'File', action: () => this.explorerController.createFile() },
      { id: 'refresh', label: 'Refresh Explorer', category: 'File', action: () => this.explorerController.refresh() }
    ];

    this.commandPaletteView.setCommands(commands);
    this.commandPaletteView.onExecute = (cmd) => cmd.action?.();
    this.commandPaletteView.bindEvents();
  }

  _bindSidebarActions() {
    document.getElementById('btn-new-sidebar-file')?.addEventListener('click', () => this.explorerController.createFile());
    document.getElementById('btn-new-sidebar-folder')?.addEventListener('click', () => this.explorerController.createFolder());
    document.getElementById('btn-refresh-tree')?.addEventListener('click', () => this.explorerController.refresh());
  }

  _bindStatusBar() {
    this.statusBarView.onZoomClick(() => this.editorController.resetZoom());
  }
}
