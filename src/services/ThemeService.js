/**
 * ThemeService — Applies themes to Monaco and UI
 */
export class ThemeService {
  constructor(themeModel, settingsModel) {
    this.themeModel = themeModel;
    this.settingsModel = settingsModel;
  }

  init() {
    const themeId = this.settingsModel.get('theme');
    this.apply(themeId);
  }

  apply(themeId) {
    const theme = this.themeModel.applyTheme(themeId);
    this.settingsModel.set('theme', themeId);
    return theme;
  }

  getMonacoTheme(themeId) {
    return this.themeModel.getTheme(themeId).monaco;
  }
}
