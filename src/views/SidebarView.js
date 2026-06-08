/**
 * SidebarView — Sidebar panel rendering
 */
export class SidebarView {
  constructor() {
    this.sidebar = document.getElementById('sidebar');
    this.title = document.getElementById('sidebar-title');
    this.content = document.getElementById('sidebar-content');
    this.currentPanel = 'explorer';
  }

  setTitle(text) {
    this.title.textContent = text;
  }

  setContent(html) {
    this.content.innerHTML = html;
  }

  toggle(show) {
    this.sidebar.classList.toggle('collapsed', !show);
  }

  renderFileTree(container, entries, depth, fileModel, onFileClick, onDirToggle) {
    entries.forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'tree-item';
      item.style.paddingLeft = `${depth * 16 + 8}px`;
      item.dataset.path = entry.path;

      if (entry.isDirectory) {
        const expanded = fileModel.isExpanded(entry.path);
        item.innerHTML = `
          <span class="tree-chevron ${expanded ? 'expanded' : ''}">▶</span>
          <span class="tree-icon">${fileModel.getFileIcon(entry.name, true)}</span>
          <span class="tree-name">${entry.name}</span>
        `;
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          onDirToggle(entry.path);
        });
        container.appendChild(item);

        if (expanded) {
          const childContainer = document.createElement('div');
          childContainer.className = 'tree-children';
          childContainer.dataset.parent = entry.path;
          container.appendChild(childContainer);
        }
      } else {
        item.innerHTML = `
          <span class="tree-chevron"></span>
          <span class="tree-icon">${fileModel.getFileIcon(entry.name, false)}</span>
          <span class="tree-name">${entry.name}</span>
        `;
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          onFileClick(entry.path);
        });
        container.appendChild(item);
      }
    });
  }

  renderSearchPanel(onSearch) {
    this.setTitle('SEARCH');
    this.setContent(`
      <div class="search-panel">
        <div class="search-input-group">
          <input type="text" id="search-input" placeholder="Search" />
          <input type="text" id="replace-input" placeholder="Replace" />
        </div>
        <div class="search-options">
          <label class="search-option"><input type="checkbox" id="search-case" /> Match Case</label>
          <label class="search-option"><input type="checkbox" id="search-regex" /> Regex</label>
          <label class="search-option"><input type="checkbox" id="search-whole" /> Whole Word</label>
        </div>
        <div class="replace-actions">
          <button id="btn-replace-one">Replace</button>
          <button id="btn-replace-all">Replace All</button>
        </div>
        <div class="search-results" id="search-results"></div>
      </div>
    `);

    const searchInput = document.getElementById('search-input');
    let debounce;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => onSearch(searchInput.value), 300);
    });
  }

  renderGitPanel(status, gitService, onFileClick, onInit) {
    this.setTitle('SOURCE CONTROL');
    if (!status.isRepo) {
      this.setContent(`
        <div class="git-panel">
          <div class="git-empty">No Git repository found</div>
          <div class="git-actions">
            <button class="btn btn-sm btn-primary" id="btn-git-init">Initialize Repository</button>
          </div>
        </div>
      `);
      document.getElementById('btn-git-init')?.addEventListener('click', onInit);
      return;
    }

    const changesHtml = status.files.length
      ? status.files.map((f) => {
          const badge = gitService.getStatusBadge(f.status);
          return `<li class="git-change-item" data-path="${f.path}">
            <span class="git-status-badge ${badge.class}">${badge.label}</span>
            <span>${f.path}</span>
          </li>`;
        }).join('')
      : '<li class="git-empty">No changes</li>';

    this.setContent(`
      <div class="git-panel">
        <div class="git-branch">
          <span class="git-branch-icon">⎇</span>
          <span>${status.branch || 'main'}</span>
        </div>
        <ul class="git-changes">${changesHtml}</ul>
      </div>
    `);

    this.content.querySelectorAll('.git-change-item').forEach((item) => {
      item.addEventListener('click', () => onFileClick(item.dataset.path));
    });
  }

  renderExtensionsPanel(extensionModel, tab = 'marketplace') {
    this.setTitle('EXTENSIONS');
    const installed = extensionModel.getInstalled();
    const marketplace = extensionModel.getMarketplace();

    this.setContent(`
      <div class="extensions-panel">
        <div class="extensions-search">
          <input type="text" id="ext-search" placeholder="Search extensions…" />
        </div>
        <div class="extensions-tabs">
          <button class="extensions-tab ${tab === 'marketplace' ? 'active' : ''}" data-tab="marketplace">Marketplace</button>
          <button class="extensions-tab ${tab === 'installed' ? 'active' : ''}" data-tab="installed">Installed (${installed.length})</button>
        </div>
        <div class="extensions-list" id="extensions-list"></div>
      </div>
    `);

    const renderList = (items, isInstalled) => {
      const list = document.getElementById('extensions-list');
      list.innerHTML = items.map((ext) => {
        const installedFlag = extensionModel.isInstalled(ext.id);
        let btnHtml = '';
        if (isInstalled) {
          btnHtml = `<button class="extension-btn uninstall" data-action="uninstall" data-id="${ext.id}">Uninstall</button>`;
          if (ext.hasUpdate) {
            btnHtml += `<button class="extension-btn update" data-action="update" data-id="${ext.id}">Update</button>`;
          }
        } else {
          btnHtml = `<button class="extension-btn install" data-action="install" data-id="${ext.id}">Install</button>`;
        }
        return `
          <div class="extension-card">
            <div class="extension-icon">${ext.icon}</div>
            <div class="extension-info">
              <div class="extension-name">${ext.name}</div>
              <div class="extension-publisher">${ext.publisher}</div>
              <div class="extension-desc">${ext.description}</div>
              <div class="extension-meta">
                <span>⭐ ${ext.rating}</span>
                <span>↓ ${ext.downloads}</span>
                <span>v${ext.version}</span>
              </div>
            </div>
            <div class="extension-actions">${btnHtml}</div>
          </div>
        `;
      }).join('');
    };

    renderList(tab === 'installed' ? installed : marketplace, tab === 'installed');

    this.content.querySelectorAll('.extensions-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.renderExtensionsPanel(extensionModel, btn.dataset.tab);
      });
    });

    this.content.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { action, id } = btn.dataset;
        const ext = marketplace.find((e) => e.id === id);
        if (action === 'install' && ext) extensionModel.install(ext);
        if (action === 'uninstall') extensionModel.uninstall(id);
        if (action === 'update') extensionModel.update(id);
        this.renderExtensionsPanel(extensionModel, tab);
      });
    });

    document.getElementById('ext-search')?.addEventListener('input', (e) => {
      const results = extensionModel.search(e.target.value);
      renderList(results, false);
    });
  }

  renderSettingsPanel(settingsModel, themeModel, onSettingChange) {
    this.setTitle('SETTINGS');
    const settings = settingsModel.getAll();
    const themes = themeModel.getAll();

    this.setContent(`
      <div class="settings-panel">
        <div class="settings-nav">
          <div class="settings-nav-item active" data-section="editor">Editor</div>
          <div class="settings-nav-item" data-section="theme">Theme</div>
          <div class="settings-nav-item" data-section="terminal">Terminal</div>
          <div class="settings-nav-item" data-section="ai">AI</div>
        </div>
        <div class="settings-content" id="settings-content">
          ${this._editorSettings(settings)}
        </div>
      </div>
    `);

    this.content.querySelectorAll('.settings-nav-item').forEach((item) => {
      item.addEventListener('click', () => {
        this.content.querySelectorAll('.settings-nav-item').forEach((i) => i.classList.remove('active'));
        item.classList.add('active');
        const section = item.dataset.section;
        const content = document.getElementById('settings-content');
        if (section === 'editor') content.innerHTML = this._editorSettings(settings);
        if (section === 'theme') content.innerHTML = this._themeSettings(settings, themes);
        if (section === 'terminal') content.innerHTML = this._terminalSettings(settings);
        if (section === 'ai') content.innerHTML = this._aiSettings(settings);
        this._bindSettingsEvents(onSettingChange);
      });
    });

    this._bindSettingsEvents(onSettingChange);
  }

  _editorSettings(s) {
    return `
      <div class="settings-section">
        <h3>Editor</h3>
        <div class="settings-row">
          <div><label>Font Size</label><div class="settings-desc">Controls editor font size</div></div>
          <input type="number" data-setting="fontSize" value="${s.fontSize}" min="8" max="32" />
        </div>
        <div class="settings-row">
          <div><label>Tab Size</label><div class="settings-desc">Number of spaces per tab</div></div>
          <input type="number" data-setting="tabSize" value="${s.tabSize}" min="1" max="8" />
        </div>
        <div class="settings-row">
          <div><label>Word Wrap</label></div>
          <select data-setting="wordWrap">
            <option value="off" ${s.wordWrap === 'off' ? 'selected' : ''}>Off</option>
            <option value="on" ${s.wordWrap === 'on' ? 'selected' : ''}>On</option>
            <option value="wordWrapColumn" ${s.wordWrap === 'wordWrapColumn' ? 'selected' : ''}>Word Wrap Column</option>
          </select>
        </div>
        <div class="settings-row">
          <div><label>Minimap</label></div>
          <input type="checkbox" data-setting="minimap" ${s.minimap ? 'checked' : ''} />
        </div>
        <div class="settings-row">
          <div><label>Line Numbers</label></div>
          <select data-setting="lineNumbers">
            <option value="on" ${s.lineNumbers === 'on' ? 'selected' : ''}>On</option>
            <option value="off" ${s.lineNumbers === 'off' ? 'selected' : ''}>Off</option>
            <option value="relative" ${s.lineNumbers === 'relative' ? 'selected' : ''}>Relative</option>
          </select>
        </div>
        <div class="settings-row">
          <div><label>Format On Save</label></div>
          <input type="checkbox" data-setting="formatOnSave" ${s.formatOnSave ? 'checked' : ''} />
        </div>
        <div class="settings-row">
          <div><label>Auto Save</label></div>
          <input type="checkbox" data-setting="autoSave" ${s.autoSave ? 'checked' : ''} />
        </div>
      </div>
    `;
  }

  _themeSettings(s, themes) {
    return `
      <div class="settings-section">
        <h3>Color Theme</h3>
        <div class="theme-grid">
          ${themes.map((t) => `
            <div class="theme-card ${s.theme === t.id ? 'active' : ''}" data-theme="${t.id}">
              <div class="theme-preview">
                <div class="tp-sidebar" style="background:${t.preview.sidebar}"></div>
                <div class="tp-editor" style="background:${t.preview.editor}"></div>
              </div>
              ${t.name}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  _terminalSettings(s) {
    return `
      <div class="settings-section">
        <h3>Terminal</h3>
        <div class="settings-row">
          <div><label>Terminal Theme</label></div>
          <select data-setting="terminalTheme">
            <option value="dark" ${s.terminalTheme === 'dark' ? 'selected' : ''}>Dark</option>
            <option value="light" ${s.terminalTheme === 'light' ? 'selected' : ''}>Light</option>
            <option value="dracula" ${s.terminalTheme === 'dracula' ? 'selected' : ''}>Dracula</option>
          </select>
        </div>
      </div>
    `;
  }

  _aiSettings(s) {
    return `
      <div class="settings-section">
        <h3>AI Assistant</h3>
        <div class="settings-row">
          <div><label>Provider</label><div class="settings-desc">AI backend provider</div></div>
          <select data-setting="aiProvider">
            <option value="mock" ${s.aiProvider === 'mock' ? 'selected' : ''}>Mock (Demo)</option>
            <option value="openai" ${s.aiProvider === 'openai' ? 'selected' : ''}>OpenAI</option>
            <option value="anthropic" ${s.aiProvider === 'anthropic' ? 'selected' : ''}>Anthropic</option>
          </select>
        </div>
        <div class="settings-row">
          <div><label>API Key</label><div class="settings-desc">Your API key (stored locally)</div></div>
          <input type="password" data-setting="aiApiKey" value="${s.aiApiKey || ''}" style="width:200px;padding:4px 8px;background:rgba(0,0,0,0.2);border:1px solid var(--border-color);border-radius:4px;color:var(--text-primary);" />
        </div>
        <div class="settings-row">
          <div><label>Model</label></div>
          <input type="text" data-setting="aiModel" value="${s.aiModel || 'gpt-4'}" style="width:200px;padding:4px 8px;background:rgba(0,0,0,0.2);border:1px solid var(--border-color);border-radius:4px;color:var(--text-primary);" />
        </div>
      </div>
    `;
  }

  _bindSettingsEvents(onSettingChange) {
    this.content.querySelectorAll('[data-setting]').forEach((el) => {
      const handler = () => {
        const key = el.dataset.setting;
        let value = el.type === 'checkbox' ? el.checked : el.value;
        if (el.type === 'number') value = parseInt(value, 10);
        onSettingChange(key, value);
      };
      el.addEventListener('change', handler);
    });

    this.content.querySelectorAll('[data-theme]').forEach((el) => {
      el.addEventListener('click', () => onSettingChange('theme', el.dataset.theme));
    });
  }
}
