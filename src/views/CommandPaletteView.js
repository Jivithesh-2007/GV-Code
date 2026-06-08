/**
 * CommandPaletteView — Command palette overlay
 */
export class CommandPaletteView {
  constructor() {
    this.overlay = document.getElementById('command-palette-overlay');
    this.input = document.getElementById('command-palette-input');
    this.list = document.getElementById('command-list');
    this.commands = [];
    this.selectedIndex = 0;
    this.onExecute = null;
  }

  setCommands(commands) {
    this.commands = commands;
  }

  show() {
    this.overlay.classList.remove('hidden');
    this.input.value = '';
    this.selectedIndex = 0;
    this.render('');
    setTimeout(() => this.input.focus(), 50);
  }

  hide() {
    this.overlay.classList.add('hidden');
  }

  isVisible() {
    return !this.overlay.classList.contains('hidden');
  }

  render(filter = '') {
    const q = filter.toLowerCase();
    const filtered = this.commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.category?.toLowerCase().includes(q)
    );

    this.list.innerHTML = filtered.map((cmd, i) => `
      <li class="${i === this.selectedIndex ? 'selected' : ''}" data-index="${i}" data-id="${cmd.id}">
        <span class="cmd-label">${cmd.label}</span>
        ${cmd.shortcut ? `<span class="cmd-shortcut">${cmd.shortcut}</span>` : ''}
      </li>
    `).join('');

    this._filtered = filtered;

    this.list.querySelectorAll('li').forEach((li) => {
      li.addEventListener('click', () => {
        const cmd = filtered[parseInt(li.dataset.index, 10)];
        if (cmd) this._execute(cmd);
      });
    });
  }

  _execute(cmd) {
    this.hide();
    if (this.onExecute) this.onExecute(cmd);
  }

  bindEvents() {
    this.input.addEventListener('input', () => {
      this.selectedIndex = 0;
      this.render(this.input.value);
    });

    this.input.addEventListener('keydown', (e) => {
      const count = this._filtered?.length || 0;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex + 1) % count;
        this.render(this.input.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex - 1 + count) % count;
        this.render(this.input.value);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (this._filtered?.[this.selectedIndex]) {
          this._execute(this._filtered[this.selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        this.hide();
      }
    });

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.hide();
    });
  }
}
