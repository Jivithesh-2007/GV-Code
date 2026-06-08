/**
 * FileModel — Workspace and file tree state
 */
export class FileModel {
  constructor() {
    this.rootPath = null;
    this.expandedDirs = new Set();
    this.treeCache = new Map();
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.getState()));
  }

  getState() {
    return {
      rootPath: this.rootPath,
      expandedDirs: new Set(this.expandedDirs)
    };
  }

  setRoot(path) {
    this.rootPath = path;
    this.expandedDirs.clear();
    this.treeCache.clear();
    if (path) this.expandedDirs.add(path);
    this.notify();
  }

  toggleDir(dirPath) {
    if (this.expandedDirs.has(dirPath)) {
      this.expandedDirs.delete(dirPath);
    } else {
      this.expandedDirs.add(dirPath);
    }
    this.notify();
  }

  isExpanded(dirPath) {
    return this.expandedDirs.has(dirPath);
  }

  invalidateCache(dirPath) {
    if (dirPath) {
      this.treeCache.delete(dirPath);
    } else {
      this.treeCache.clear();
    }
  }

  async getDirectoryContents(dirPath) {
    if (this.treeCache.has(dirPath)) {
      return this.treeCache.get(dirPath);
    }
    const entries = await window.gvCode.readDir(dirPath);
    this.treeCache.set(dirPath, entries);
    return entries;
  }

  getFileIcon(name, isDirectory) {
    if (isDirectory) return '📁';
    const ext = name.split('.').pop()?.toLowerCase();
    const icons = {
      js: '🟨', jsx: '⚛️', ts: '🔷', tsx: '⚛️',
      html: '🌐', css: '🎨', scss: '🎨',
      json: '📋', md: '📝', py: '🐍',
      java: '☕', c: '🔧', cpp: '🔧', h: '🔧',
      go: '🔵', rs: '🦀', sql: '🗄️',
      yml: '⚙️', yaml: '⚙️', xml: '📰',
      png: '🖼️', jpg: '🖼️', svg: '🖼️',
      git: '🔀'
    };
    return icons[ext] || '📄';
  }

  detectLanguage(filePath) {
    const ext = filePath.split('.').pop()?.toLowerCase();
    const map = {
      js: 'javascript', jsx: 'javascript', mjs: 'javascript',
      ts: 'typescript', tsx: 'typescript',
      html: 'html', htm: 'html',
      css: 'css', scss: 'scss', less: 'less',
      json: 'json', py: 'python',
      java: 'java', c: 'c', cpp: 'cpp', h: 'c', hpp: 'cpp',
      md: 'markdown', xml: 'xml', yaml: 'yaml', yml: 'yaml',
      sql: 'sql', sh: 'shell', bash: 'shell',
      go: 'go', rs: 'rust', php: 'php', rb: 'ruby'
    };
    return map[ext] || 'plaintext';
  }
}
