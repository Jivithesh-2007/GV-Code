/**
 * ExtensionModel — Extension marketplace data
 */
export class ExtensionModel {
  constructor() {
    this.installed = this._loadInstalled();
    this.marketplace = [
      {
        id: 'gv.prettier',
        name: 'Prettier',
        publisher: 'GV-Code',
        description: 'Code formatter for JavaScript, TypeScript, CSS, and more',
        version: '3.2.5',
        icon: '✨',
        downloads: '12M',
        rating: 4.8
      },
      {
        id: 'gv.eslint',
        name: 'ESLint',
        publisher: 'Microsoft',
        description: 'Integrates ESLint into GV-Code for JavaScript linting',
        version: '3.0.10',
        icon: '🔍',
        downloads: '28M',
        rating: 4.7
      },
      {
        id: 'gv.gitlens',
        name: 'GitLens',
        publisher: 'GitKraken',
        description: 'Supercharge Git capabilities with blame, history, and more',
        version: '15.0.0',
        icon: '🔀',
        downloads: '32M',
        rating: 4.9
      },
      {
        id: 'gv.python',
        name: 'Python',
        publisher: 'Microsoft',
        description: 'Rich Python language support with IntelliSense and debugging',
        version: '2024.12.0',
        icon: '🐍',
        downloads: '45M',
        rating: 4.6
      },
      {
        id: 'gv.live-server',
        name: 'Live Server',
        publisher: 'Ritwick Dey',
        description: 'Launch a local development server with live reload',
        version: '5.7.9',
        icon: '🌐',
        downloads: '18M',
        rating: 4.5
      },
      {
        id: 'gv.material-icons',
        name: 'Material Icon Theme',
        publisher: 'Philipp Kief',
        description: 'Material Design icons for files and folders',
        version: '5.0.0',
        icon: '🎨',
        downloads: '22M',
        rating: 4.9
      },
      {
        id: 'gv.ai-copilot',
        name: 'GV AI Copilot',
        publisher: 'GV-Code',
        description: 'AI-powered code completion and suggestions',
        version: '1.0.0',
        icon: '🤖',
        downloads: '5M',
        rating: 4.7
      },
      {
        id: 'gv.docker',
        name: 'Docker',
        publisher: 'Microsoft',
        description: 'Build, manage and deploy containerized applications',
        version: '1.29.0',
        icon: '🐳',
        downloads: '15M',
        rating: 4.4
      }
    ];
    this.listeners = new Set();
  }

  _loadInstalled() {
    try {
      return JSON.parse(localStorage.getItem('gv-installed-extensions') || '[]');
    } catch {
      return [];
    }
  }

  _saveInstalled() {
    localStorage.setItem('gv-installed-extensions', JSON.stringify(this.installed));
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn());
  }

  isInstalled(id) {
    return this.installed.some((e) => e.id === id);
  }

  install(ext) {
    if (!this.isInstalled(ext.id)) {
      this.installed.push({ ...ext, installedVersion: ext.version, hasUpdate: false });
      this._saveInstalled();
      this.notify();
    }
  }

  uninstall(id) {
    this.installed = this.installed.filter((e) => e.id !== id);
    this._saveInstalled();
    this.notify();
  }

  update(id) {
    const ext = this.installed.find((e) => e.id === id);
    const market = this.marketplace.find((e) => e.id === id);
    if (ext && market) {
      ext.installedVersion = market.version;
      ext.version = market.version;
      ext.hasUpdate = false;
      this._saveInstalled();
      this.notify();
    }
  }

  search(query) {
    const q = query.toLowerCase();
    return this.marketplace.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.publisher.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    );
  }

  getInstalled() {
    return this.installed;
  }

  getMarketplace() {
    return this.marketplace;
  }
}
