/**
 * EditorController — Monaco editor and tab management
 */
import { showToast, logOutput } from '../services/Utils.js';

export class EditorController {
  constructor(tabModel, fileModel, fileSystemService, editorView, statusBarView, settingsModel, themeService) {
    this.tabModel = tabModel;
    this.fileModel = fileModel;
    this.fs = fileSystemService;
    this.editorView = editorView;
    this.statusBarView = statusBarView;
    this.settingsModel = settingsModel;
    this.themeService = themeService;
    this.zoomLevel = 0;
  }

  async init() {
    await this.editorView.initMonaco();
    this._applySettings();

    this.tabModel.subscribe((state) => {
      this.editorView.renderTabs(
        state.tabs,
        state.activeTabId,
        (tabId) => this.switchTab(tabId),
        (tabId) => this.closeTab(tabId)
      );
    });

    this.settingsModel.subscribe(() => this._applySettings());
  }

  _applySettings() {
    const s = this.settingsModel.getAll();
    const theme = this.themeService.getMonacoTheme(s.theme);
    this.editorView.setTheme(theme);
    this.editorView.updateOptions({
      fontSize: s.fontSize,
      tabSize: s.tabSize,
      wordWrap: s.wordWrap,
      minimap: { enabled: s.minimap },
      lineNumbers: s.lineNumbers
    });
    this.statusBarView.setIndent(s.tabSize);
  }

  async openFile(filePath) {
    try {
      const content = await this.fs.readFile(filePath);
      const language = this.fileModel.detectLanguage(filePath);
      const fileName = this.fs.getFileName(filePath);

      const tab = this.tabModel.addTab({
        filePath,
        fileName,
        language,
        content,
        icon: this.fileModel.getFileIcon(fileName, false)
      });

      this._showEditor(tab);
      this.statusBarView.setLanguage(language.charAt(0).toUpperCase() + language.slice(1));
    } catch (err) {
      showToast(`Failed to open file: ${err.message}`, 'error');
    }
  }

  _showEditor(tab) {
    const s = this.settingsModel.getAll();
    const theme = this.themeService.getMonacoTheme(s.theme);

    if (!this.editorView.getEditor()) {
      const editor = this.editorView.createEditor({
        content: tab.content,
        language: tab.language,
        theme,
        fontSize: s.fontSize,
        tabSize: s.tabSize,
        wordWrap: s.wordWrap,
        minimap: s.minimap,
        lineNumbers: s.lineNumbers
      });

      editor.onDidChangeCursorPosition((e) => {
        this.statusBarView.setCursor(e.position.lineNumber, e.position.column);
      });

      editor.onDidChangeModelContent(() => {
        const active = this.tabModel.getActiveTab();
        if (active) {
          active.content = this.editorView.getContent();
          this.tabModel.markDirty(active.id, true);
        }
      });
    } else {
      this.editorView.setContent(tab.content, tab.language);
    }
  }

  switchTab(tabId) {
    const tab = this.tabModel.tabs.find((t) => t.id === tabId);
    if (!tab) return;

    const active = this.tabModel.getActiveTab();
    if (active && this.editorView.getEditor()) {
      active.content = this.editorView.getContent();
    }

    this.tabModel.setActiveTab(tabId);
    this._showEditor(tab);
    this.statusBarView.setLanguage(tab.language.charAt(0).toUpperCase() + tab.language.slice(1));
  }

  closeTab(tabId) {
    const tab = this.tabModel.tabs.find((t) => t.id === tabId);
    if (tab?.isDirty) {
      const save = confirm(`Save changes to ${tab.fileName}?`);
      if (save) this.saveTab(tabId);
    }
    this.tabModel.closeTab(tabId);

    const active = this.tabModel.getActiveTab();
    if (active) {
      this._showEditor(active);
    }
  }

  async saveActiveFile() {
    const tab = this.tabModel.getActiveTab();
    if (!tab) return;
    await this.saveTab(tab.id);
  }

  async saveTab(tabId) {
    const tab = this.tabModel.tabs.find((t) => t.id === tabId);
    if (!tab) return;

    if (this.editorView.getEditor() && tab.id === this.tabModel.activeTabId) {
      tab.content = this.editorView.getContent();
    }

    await this.fs.saveFile(tab.filePath, tab.content);
    this.tabModel.markClean(tab.id);
    showToast(`Saved ${tab.fileName}`, 'success');
    logOutput(`Saved: ${tab.filePath}`);
  }

  async saveAll() {
    const active = this.tabModel.getActiveTab();
    if (active && this.editorView.getEditor()) {
      active.content = this.editorView.getContent();
    }

    for (const tab of this.tabModel.tabs) {
      if (tab.isDirty) {
        await this.fs.saveFile(tab.filePath, tab.content);
        this.tabModel.markClean(tab.id);
      }
    }
    showToast('All files saved', 'success');
  }

  getSelectedCode() {
    const editor = this.editorView.getEditor();
    if (!editor) return '';
    const selection = editor.getSelection();
    return editor.getModel().getValueInRange(selection) || editor.getValue();
  }

  getActiveLanguage() {
    return this.tabModel.getActiveTab()?.language || 'plaintext';
  }

  find() {
    this.editorView.showFindWidget();
  }

  replace() {
    this.editorView.showReplaceWidget();
  }

  zoomIn() {
    this.zoomLevel = Math.min(this.zoomLevel + 1, 10);
    this.editorView.updateOptions({ fontSize: this.settingsModel.get('fontSize') + this.zoomLevel });
    this.statusBarView.setZoom(this.zoomLevel);
  }

  zoomOut() {
    this.zoomLevel = Math.max(this.zoomLevel - 1, -5);
    this.editorView.updateOptions({ fontSize: this.settingsModel.get('fontSize') + this.zoomLevel });
    this.statusBarView.setZoom(this.zoomLevel);
  }

  resetZoom() {
    this.zoomLevel = 0;
    this.editorView.updateOptions({ fontSize: this.settingsModel.get('fontSize') });
    this.statusBarView.setZoom(0);
  }
}
