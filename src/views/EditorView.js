/**
 * EditorView — Tab bar and Monaco editor container
 */
export class EditorView {
  constructor() {
    this.tabsContainer = document.getElementById('tabs');
    this.editorArea = document.getElementById('editor-area');
    this.monacoContainer = document.getElementById('monaco-container');
    this.editorEmpty = document.getElementById('editor-empty');
    this.editor = null;
    this.monaco = null;
  }

  async initMonaco() {
    const monacoPath = await window.gvCode.getMonacoPath();

    return new Promise((resolve) => {
      const loaderScript = document.createElement('script');
      loaderScript.src = `${monacoPath}/loader.js`;
      loaderScript.onload = () => {
        require.config({ paths: { vs: monacoPath } });
        require(['vs/editor/editor.main'], () => {
          this.monaco = window.monaco;
          resolve(this.monaco);
        });
      };
      document.head.appendChild(loaderScript);
    });
  }

  createEditor(options = {}) {
    if (this.editor) {
      this.editor.dispose();
    }

    this.editor = this.monaco.editor.create(this.monacoContainer, {
      value: options.content || '',
      language: options.language || 'plaintext',
      theme: options.theme || 'vs-dark',
      fontSize: options.fontSize || 14,
      tabSize: options.tabSize || 2,
      wordWrap: options.wordWrap || 'off',
      minimap: { enabled: options.minimap !== false },
      lineNumbers: options.lineNumbers || 'on',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      renderWhitespace: 'selection',
      folding: true,
      bracketPairColorization: { enabled: true },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      padding: { top: 8 },
      fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
      fontLigatures: true
    });

    this.editorEmpty.classList.add('hidden');
    return this.editor;
  }

  getEditor() {
    return this.editor;
  }

  getMonaco() {
    return this.monaco;
  }

  setContent(content, language) {
    if (!this.editor) return;
    const model = this.editor.getModel();
    if (model) {
      this.monaco.editor.setModelLanguage(model, language);
      this.editor.setValue(content);
    }
  }

  getContent() {
    return this.editor?.getValue() || '';
  }

  updateOptions(options) {
    this.editor?.updateOptions(options);
  }

  setTheme(theme) {
    this.monaco?.editor.setTheme(theme);
  }

  renderTabs(tabs, activeTabId, onTabClick, onTabClose) {
    this.tabsContainer.innerHTML = tabs.map((tab) => `
      <div class="tab ${tab.id === activeTabId ? 'active' : ''} ${tab.isDirty ? 'modified' : ''}" data-tab-id="${tab.id}">
        <span class="tab-icon">${tab.icon}</span>
        <span class="tab-name">${tab.fileName}</span>
        <button class="tab-close" data-close="${tab.id}">×</button>
      </div>
    `).join('');

    this.tabsContainer.querySelectorAll('.tab').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.tab-close')) return;
        onTabClick(el.dataset.tabId);
      });
    });

    this.tabsContainer.querySelectorAll('.tab-close').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onTabClose(btn.dataset.close);
      });
    });

    if (tabs.length === 0) {
      this.editorEmpty.classList.remove('hidden');
    }
  }

  showFindWidget() {
    this.editor?.getAction('actions.find')?.run();
  }

  showReplaceWidget() {
    this.editor?.getAction('editor.action.startFindReplaceAction')?.run();
  }

  setZoom(level) {
    this.monaco?.editor.setModelMarkers;
    this.editor?.updateOptions({ fontSize: 14 + level });
  }

  onCursorChange(callback) {
    this.editor?.onDidChangeCursorPosition((e) => callback(e));
  }

  onContentChange(callback) {
    this.editor?.onDidChangeModelContent(() => callback());
  }
}
