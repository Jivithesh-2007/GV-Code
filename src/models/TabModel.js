/**
 * TabModel — Manages open editor tabs state
 */
export class TabModel {
  constructor() {
    this.tabs = [];
    this.activeTabId = null;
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
      tabs: [...this.tabs],
      activeTabId: this.activeTabId
    };
  }

  addTab(tab) {
    const existing = this.tabs.find((t) => t.filePath === tab.filePath);
    if (existing) {
      this.activeTabId = existing.id;
      this.notify();
      return existing;
    }
    const newTab = {
      id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      filePath: tab.filePath,
      fileName: tab.fileName,
      language: tab.language || 'plaintext',
      content: tab.content || '',
      isDirty: false,
      icon: tab.icon || '📄'
    };
    this.tabs.push(newTab);
    this.activeTabId = newTab.id;
    this.notify();
    return newTab;
  }

  closeTab(tabId) {
    const index = this.tabs.findIndex((t) => t.id === tabId);
    if (index === -1) return;
    this.tabs.splice(index, 1);
    if (this.activeTabId === tabId) {
      const next = this.tabs[index] || this.tabs[index - 1];
      this.activeTabId = next ? next.id : null;
    }
    this.notify();
  }

  setActiveTab(tabId) {
    if (this.tabs.find((t) => t.id === tabId)) {
      this.activeTabId = tabId;
      this.notify();
    }
  }

  getActiveTab() {
    return this.tabs.find((t) => t.id === this.activeTabId) || null;
  }

  markDirty(tabId, dirty = true) {
    const tab = this.tabs.find((t) => t.id === tabId);
    if (tab) {
      tab.isDirty = dirty;
      this.notify();
    }
  }

  updateContent(tabId, content) {
    const tab = this.tabs.find((t) => t.id === tabId);
    if (tab) {
      tab.content = content;
      tab.isDirty = true;
      this.notify();
    }
  }

  markClean(tabId) {
    this.markDirty(tabId, false);
  }

  closeAll() {
    this.tabs = [];
    this.activeTabId = null;
    this.notify();
  }

  closeOthers(keepTabId) {
    this.tabs = this.tabs.filter((t) => t.id === keepTabId);
    this.activeTabId = keepTabId;
    this.notify();
  }
}
