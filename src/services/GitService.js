/**
 * GitService — Git operations wrapper
 */
export class GitService {
  constructor() {
    this.status = { branch: '', files: [], isRepo: false };
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.status));
  }

  async refresh(repoPath) {
    if (!repoPath) {
      this.status = { branch: '', files: [], isRepo: false };
      this.notify();
      return;
    }
    this.status = await window.gvCode.gitStatus(repoPath);
    this.notify();
  }

  async init(repoPath) {
    await window.gvCode.gitInit(repoPath);
    await this.refresh(repoPath);
  }

  getStatusBadge(status) {
    const map = {
      M: { label: 'M', class: 'modified' },
      A: { label: 'A', class: 'added' },
      D: { label: 'D', class: 'deleted' },
      '?': { label: 'U', class: 'untracked' },
      '??': { label: 'U', class: 'untracked' }
    };
    return map[status] || { label: status, class: 'modified' };
  }
}
