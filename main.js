const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { exec, spawn } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

let mainWindow = null;
const isDev = process.argv.includes('--dev');

function getRecentFilePath() {
  return path.join(app.getPath('userData'), 'recent-projects.json');
}

function getSettingsFilePath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: 'GV-Code',
    backgroundColor: '#1e1e1e',
    show: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (isDev) mainWindow.webContents.openDevTools({ mode: 'detach' });
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Folder…',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow?.webContents.send('menu:open-folder')
        },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow?.webContents.send('menu:save')
        },
        {
          label: 'Save All',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => mainWindow?.webContents.send('menu:save-all')
        },
        { type: 'separator' },
        {
          label: 'Close Editor',
          accelerator: 'CmdOrCtrl+W',
          click: () => mainWindow?.webContents.send('menu:close-tab')
        },
        { type: 'separator' },
        { role: 'quit', label: 'Exit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
        { type: 'separator' },
        {
          label: 'Find',
          accelerator: 'CmdOrCtrl+F',
          click: () => mainWindow?.webContents.send('menu:find')
        },
        {
          label: 'Replace',
          accelerator: 'CmdOrCtrl+H',
          click: () => mainWindow?.webContents.send('menu:replace')
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Command Palette',
          accelerator: 'CmdOrCtrl+Shift+P',
          click: () => mainWindow?.webContents.send('menu:command-palette')
        },
        { type: 'separator' },
        {
          label: 'Toggle Terminal',
          accelerator: 'CmdOrCtrl+`',
          click: () => mainWindow?.webContents.send('menu:toggle-terminal')
        },
        {
          label: 'Toggle Sidebar',
          accelerator: 'CmdOrCtrl+B',
          click: () => mainWindow?.webContents.send('menu:toggle-sidebar')
        },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About GV-Code',
          click: () => mainWindow?.webContents.send('menu:about')
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function readJsonSafe(filePath, fallback = {}) {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return fallback;
  }
}

async function writeJsonSafe(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ─── IPC: Dialog ───────────────────────────────────────────────
ipcMain.handle('dialog:open-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

ipcMain.handle('dialog:save-file', async (_, defaultPath) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultPath || 'untitled.txt'
  });
  if (result.canceled) return null;
  return result.filePath;
});

// ─── IPC: File System ──────────────────────────────────────────
ipcMain.handle('fs:read-dir', async (_, dirPath) => {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const items = await Promise.all(
    entries
      .filter((e) => !e.name.startsWith('.') || e.name === '.git')
      .map(async (entry) => {
        const fullPath = path.join(dirPath, entry.name);
        return {
          name: entry.name,
          path: fullPath,
          isDirectory: entry.isDirectory(),
          isFile: entry.isFile()
        };
      })
  );
  return items.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
});

ipcMain.handle('fs:read-file', async (_, filePath) => {
  return fs.readFile(filePath, 'utf-8');
});

ipcMain.handle('fs:write-file', async (_, filePath, content) => {
  await fs.writeFile(filePath, content, 'utf-8');
  return true;
});

ipcMain.handle('fs:create-file', async (_, filePath, content = '') => {
  await fs.writeFile(filePath, content, 'utf-8');
  return true;
});

ipcMain.handle('fs:delete', async (_, targetPath) => {
  const stat = await fs.stat(targetPath);
  if (stat.isDirectory()) {
    await fs.rm(targetPath, { recursive: true });
  } else {
    await fs.unlink(targetPath);
  }
  return true;
});

ipcMain.handle('fs:rename', async (_, oldPath, newPath) => {
  await fs.rename(oldPath, newPath);
  return true;
});

ipcMain.handle('fs:exists', async (_, targetPath) => {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('fs:stat', async (_, targetPath) => {
  const stat = await fs.stat(targetPath);
  return {
    isDirectory: stat.isDirectory(),
    isFile: stat.isFile(),
    size: stat.size,
    modified: stat.mtime.toISOString()
  };
});

// ─── IPC: Recent Projects ──────────────────────────────────────
ipcMain.handle('recent:get', async () => {
  const data = await readJsonSafe(getRecentFilePath(), { projects: [] });
  return data.projects || [];
});

ipcMain.handle('recent:add', async (_, projectPath) => {
  const data = await readJsonSafe(getRecentFilePath(), { projects: [] });
  let projects = data.projects || [];
  projects = projects.filter((p) => p !== projectPath);
  projects.unshift(projectPath);
  projects = projects.slice(0, 10);
  await writeJsonSafe(getRecentFilePath(), { projects });
  return projects;
});

// ─── IPC: Settings ─────────────────────────────────────────────
ipcMain.handle('settings:get', async () => {
  return readJsonSafe(getSettingsFilePath(), {});
});

ipcMain.handle('settings:save', async (_, settings) => {
  await writeJsonSafe(getSettingsFilePath(), settings);
  return true;
});

// ─── IPC: Git ──────────────────────────────────────────────────
ipcMain.handle('git:status', async (_, repoPath) => {
  try {
    const { stdout: branch } = await execAsync('git rev-parse --abbrev-ref HEAD', { cwd: repoPath });
    const { stdout: status } = await execAsync('git status --porcelain', { cwd: repoPath });
    const files = status
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const statusCode = line.substring(0, 2).trim();
        const filePath = line.substring(3);
        return { status: statusCode || '?', path: filePath };
      });
    return { branch: branch.trim(), files, isRepo: true };
  } catch {
    return { branch: '', files: [], isRepo: false };
  }
});

ipcMain.handle('git:init', async (_, repoPath) => {
  await execAsync('git init', { cwd: repoPath });
  return true;
});

// ─── IPC: Terminal ─────────────────────────────────────────────
const terminals = new Map();
let terminalCounter = 0;

ipcMain.handle('terminal:create', async (_, cwd) => {
  const shellCmd = process.platform === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/zsh';
  const id = ++terminalCounter;

  const pty = spawn(shellCmd, [], {
    cwd: cwd || process.env.HOME,
    env: process.env,
    stdio: 'pipe'
  });

  terminals.set(id, pty);

  pty.stdout.on('data', (data) => {
    mainWindow?.webContents.send(`terminal:data:${id}`, data.toString());
  });

  pty.stderr.on('data', (data) => {
    mainWindow?.webContents.send(`terminal:data:${id}`, data.toString());
  });

  pty.on('exit', () => {
    mainWindow?.webContents.send(`terminal:exit:${id}`);
    terminals.delete(id);
  });

  return id;
});

ipcMain.handle('terminal:write', async (_, id, data) => {
  const pty = terminals.get(id);
  if (pty) pty.stdin.write(data);
});

ipcMain.handle('terminal:resize', async (_, id, cols, rows) => {
  const pty = terminals.get(id);
  if (pty && pty.stdout.isTTY === false) {
    try {
      pty.stdout.rows = rows;
      pty.stdout.columns = cols;
    } catch {
      /* spawn-based fallback — resize not supported */
    }
  }
});

ipcMain.handle('terminal:kill', async (_, id) => {
  const pty = terminals.get(id);
  if (pty) {
    pty.kill();
    terminals.delete(id);
  }
});

// ─── IPC: App ──────────────────────────────────────────────────
ipcMain.handle('app:get-path', (_, name) => app.getPath(name));
ipcMain.handle('app:get-version', () => app.getVersion());
ipcMain.handle('app:open-external', (_, url) => shell.openExternal(url));

ipcMain.handle('monaco:get-path', () => {
  return path.join(__dirname, 'node_modules', 'monaco-editor', 'min', 'vs');
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
