/**
 * StatusBarView — Bottom status bar
 */
export class StatusBarView {
  constructor() {
    this.branch = document.getElementById('status-branch');
    this.language = document.getElementById('status-language');
    this.cursor = document.getElementById('status-cursor');
    this.zoom = document.getElementById('status-zoom');
    this.indent = document.getElementById('status-indent');
  }

  setBranch(name) {
    this.branch.textContent = name ? `⎇ ${name}` : '⎇ —';
  }

  setLanguage(lang) {
    this.language.textContent = lang || 'Plain Text';
  }

  setCursor(line, column) {
    this.cursor.textContent = `Ln ${line}, Col ${column}`;
  }

  setZoom(level) {
    const pct = Math.round(100 + level * 10);
    this.zoom.textContent = `${pct}%`;
  }

  setIndent(size) {
    this.indent.textContent = `Spaces: ${size}`;
  }

  onZoomClick(callback) {
    this.zoom.addEventListener('click', callback);
  }

  onLanguageClick(callback) {
    this.language.addEventListener('click', callback);
  }
}
