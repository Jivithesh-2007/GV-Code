/**
 * ThemeModel — Theme definitions and management
 */
export class ThemeModel {
  constructor() {
    this.themes = [
      {
        id: 'theme-gv-purple',
        name: 'GV Purple',
        monaco: 'vs-dark',
        preview: { sidebar: '#161625', editor: '#12121f' }
      },
      {
        id: 'theme-dark-plus',
        name: 'Dark+',
        monaco: 'vs-dark',
        preview: { sidebar: '#252526', editor: '#1e1e1e' }
      },
      {
        id: 'theme-monokai',
        name: 'Monokai',
        monaco: 'vs-dark',
        preview: { sidebar: '#1e1f1c', editor: '#272822' }
      },
      {
        id: 'theme-dracula',
        name: 'Dracula',
        monaco: 'vs-dark',
        preview: { sidebar: '#21222c', editor: '#282a36' }
      },
      {
        id: 'theme-nord',
        name: 'Nord',
        monaco: 'vs-dark',
        preview: { sidebar: '#3b4252', editor: '#2e3440' }
      },
      {
        id: 'theme-light',
        name: 'Light',
        monaco: 'vs',
        preview: { sidebar: '#f3f3f3', editor: '#ffffff' }
      }
    ];
  }

  getTheme(id) {
    return this.themes.find((t) => t.id === id) || this.themes[0];
  }

  getAll() {
    return this.themes;
  }

  applyTheme(themeId) {
    const theme = this.getTheme(themeId);
    document.body.className = theme.id;
    return theme;
  }
}
