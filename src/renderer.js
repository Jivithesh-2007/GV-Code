/**
 * GV-Code — Renderer Entry Point
 * Code Faster. Build Smarter.
 */
import { TabModel } from './models/TabModel.js';
import { SettingsModel } from './models/SettingsModel.js';
import { ThemeModel } from './models/ThemeModel.js';
import { ExtensionModel } from './models/ExtensionModel.js';
import { FileModel } from './models/FileModel.js';

import { FileSystemService } from './services/FileSystemService.js';
import { AIService } from './services/AIService.js';
import { GitService } from './services/GitService.js';
import { ThemeService } from './services/ThemeService.js';

import { WelcomeView } from './views/WelcomeView.js';
import { ActivityBarView } from './views/ActivityBarView.js';
import { SidebarView } from './views/SidebarView.js';
import { EditorView } from './views/EditorView.js';
import { StatusBarView } from './views/StatusBarView.js';
import { CommandPaletteView } from './views/CommandPaletteView.js';
import { AIPanelView } from './views/AIPanelView.js';

import { ExplorerController } from './controllers/ExplorerController.js';
import { EditorController } from './controllers/EditorController.js';
import { TerminalController } from './controllers/TerminalController.js';
import { AIController } from './controllers/AIController.js';
import { AppController } from './controllers/AppController.js';

document.addEventListener('DOMContentLoaded', async () => {
  const tabModel = new TabModel();
  const settingsModel = new SettingsModel();
  const themeModel = new ThemeModel();
  const extensionModel = new ExtensionModel();
  const fileModel = new FileModel();

  const fs = new FileSystemService(fileModel);
  const aiService = new AIService();
  const gitService = new GitService();
  const themeService = new ThemeService(themeModel, settingsModel);

  const welcomeView = new WelcomeView();
  const activityBarView = new ActivityBarView();
  const sidebarView = new SidebarView();
  const editorView = new EditorView();
  const statusBarView = new StatusBarView();
  const commandPaletteView = new CommandPaletteView();
  const aiPanelView = new AIPanelView();

  const editorController = new EditorController(
    tabModel, fileModel, fs, editorView, statusBarView, settingsModel, themeService
  );

  const explorerController = new ExplorerController(
    fileModel, fs, sidebarView, editorController
  );

  const terminalController = new TerminalController();

  const aiController = new AIController(aiService, aiPanelView, editorController);

  const app = new AppController({
    tabModel,
    settingsModel,
    themeModel,
    extensionModel,
    fileModel,
    fs,
    gitService,
    themeService,
    welcomeView,
    activityBarView,
    sidebarView,
    editorView,
    statusBarView,
    commandPaletteView,
    editorController,
    explorerController,
    terminalController,
    aiController
  });

  try {
    await app.init();
  } catch (err) {
    console.error('GV-Code initialization failed:', err);
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#1e1e1e;color:#f44;font-family:sans-serif;">
        <div style="text-align:center;">
          <h2>Failed to initialize GV-Code</h2>
          <p style="color:#888;margin-top:8px;">${err.message}</p>
        </div>
      </div>
    `;
  }
});
