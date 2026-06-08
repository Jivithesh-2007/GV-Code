/**
 * TerminalController — Integrated terminal with xterm.js
 */
export class TerminalController {
  constructor() {
    this.panel = document.getElementById('bottom-panel');
    this.terminalTabs = document.getElementById('terminal-tabs');
    this.terminalContainer = document.getElementById('terminal-container');
    this.terminals = [];
    this.activeTerminalId = null;
  }

  toggle() {
    this.panel.classList.toggle('hidden');
    if (!this.panel.classList.contains('hidden') && this.terminals.length === 0) {
      this.createTerminal();
    }
    if (!this.panel.classList.contains('hidden')) {
      this._fitActive();
    }
  }

  show() {
    this.panel.classList.remove('hidden');
    if (this.terminals.length === 0) this.createTerminal();
  }

  hide() {
    this.panel.classList.add('hidden');
  }

  async createTerminal(cwd) {
    const Terminal = window.Terminal;
    const FitAddonClass = window.FitAddon?.FitAddon || window.FitAddon;

    if (!Terminal || !FitAddonClass) {
      console.warn('xterm.js not loaded');
      return;
    }

    const id = await window.gvCode.createTerminal(cwd);
    const term = new Terminal({
      theme: this._getTheme(),
      fontFamily: "'SF Mono', 'Fira Code', Consolas, monospace",
      fontSize: 13,
      cursorBlink: true,
      scrollback: 5000
    });

    const fitAddon = new FitAddonClass();
    term.loadAddon(fitAddon);

    const wrapper = document.createElement('div');
    wrapper.className = 'terminal-instance';
    wrapper.id = `terminal-${id}`;
    this.terminalContainer.appendChild(wrapper);
    term.open(wrapper);

    const tabEl = document.createElement('div');
    tabEl.className = 'terminal-tab';
    tabEl.dataset.id = id;
    tabEl.innerHTML = `<span>Terminal ${this.terminals.length + 1}</span>`;
    this.terminalTabs.appendChild(tabEl);

    tabEl.addEventListener('click', () => this.switchTerminal(id));

    window.gvCode.onTerminalData(id, (data) => term.write(data));
    window.gvCode.onTerminalExit(id, () => {
      term.write('\r\n\x1b[33m[Process exited]\x1b[0m\r\n');
    });

    term.onData((data) => window.gvCode.writeTerminal(id, data));

    this.terminals.push({ id, term, fitAddon, wrapper, tabEl });
    this.switchTerminal(id);

    setTimeout(() => fitAddon.fit(), 100);
  }

  switchTerminal(id) {
    this.activeTerminalId = id;
    this.terminals.forEach((t) => {
      t.wrapper.classList.toggle('active', t.id === id);
      t.tabEl.classList.toggle('active', t.id === id);
    });
    this._fitActive();
  }

  _fitActive() {
    const active = this.terminals.find((t) => t.id === this.activeTerminalId);
    if (active) {
      try {
        active.fitAddon.fit();
        const dims = active.fitAddon.proposeDimensions();
        if (dims) {
          window.gvCode.resizeTerminal(active.id, dims.cols, dims.rows);
        }
      } catch {
        /* fit not available */
      }
    }
  }

  clearActive() {
    const active = this.terminals.find((t) => t.id === this.activeTerminalId);
    if (active) active.term.clear();
  }

  _getTheme() {
    const themes = {
      dark: { background: '#1e1e1e', foreground: '#cccccc', cursor: '#ffffff', selectionBackground: '#264f78' },
      light: { background: '#ffffff', foreground: '#333333', cursor: '#000000', selectionBackground: '#add6ff' },
      dracula: { background: '#282a36', foreground: '#f8f8f2', cursor: '#f8f8f0', selectionBackground: '#44475a' }
    };
    const saved = localStorage.getItem('gv-terminal-theme') || 'dark';
    return themes[saved] || themes.dark;
  }

  bindPanelTabs() {
    document.querySelectorAll('.panel-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.panel-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.panel-view').forEach((v) => v.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`panel-${tab.dataset.panel}`)?.classList.add('active');
      });
    });

    document.getElementById('btn-new-terminal')?.addEventListener('click', () => this.createTerminal());
    document.getElementById('btn-clear-terminal')?.addEventListener('click', () => this.clearActive());
    document.getElementById('btn-close-panel')?.addEventListener('click', () => this.hide());
  }
}
