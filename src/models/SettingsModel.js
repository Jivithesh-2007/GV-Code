/**
 * SettingsModel — Application settings persistence
 */
export class SettingsModel {
  constructor() {
    this.defaults = {
      theme: 'theme-gv-purple',
      fontSize: 14,
      tabSize: 2,
      wordWrap: 'off',
      minimap: true,
      lineNumbers: 'on',
      autoSave: false,
      autoSaveDelay: 1000,
      formatOnSave: false,
      terminalTheme: 'dark',
      aiProvider: 'mock',
      aiApiKey: '',
      aiModel: 'gpt-4',
      zoomLevel: 0
    };
    this.settings = { ...this.defaults };
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.getAll()));
  }

  async load() {
    try {
      const saved = await window.gvCode.getSettings();
      this.settings = { ...this.defaults, ...saved };
    } catch {
      this.settings = { ...this.defaults };
    }
    this.notify();
    return this.settings;
  }

  async save() {
    await window.gvCode.saveSettings(this.settings);
    this.notify();
  }

  get(key) {
    return this.settings[key] ?? this.defaults[key];
  }

  set(key, value) {
    this.settings[key] = value;
    this.notify();
    this.save();
  }

  getAll() {
    return { ...this.settings };
  }
}
