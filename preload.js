const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gvCode', {
  // Dialog
  openFolderDialog: () => ipcRenderer.invoke('dialog:open-folder'),
  saveFileDialog: (defaultPath) => ipcRenderer.invoke('dialog:save-file', defaultPath),

  // File System
  readDir: (dirPath) => ipcRenderer.invoke('fs:read-dir', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('fs:read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('fs:write-file', filePath, content),
  createFile: (filePath, content) => ipcRenderer.invoke('fs:create-file', filePath, content),
  deletePath: (targetPath) => ipcRenderer.invoke('fs:delete', targetPath),
  renamePath: (oldPath, newPath) => ipcRenderer.invoke('fs:rename', oldPath, newPath),
  exists: (targetPath) => ipcRenderer.invoke('fs:exists', targetPath),
  stat: (targetPath) => ipcRenderer.invoke('fs:stat', targetPath),

  // Recent Projects
  getRecentProjects: () => ipcRenderer.invoke('recent:get'),
  addRecentProject: (projectPath) => ipcRenderer.invoke('recent:add', projectPath),

  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),

  // Git
  gitStatus: (repoPath) => ipcRenderer.invoke('git:status', repoPath),
  gitInit: (repoPath) => ipcRenderer.invoke('git:init', repoPath),

  // Terminal
  createTerminal: (cwd) => ipcRenderer.invoke('terminal:create', cwd),
  writeTerminal: (id, data) => ipcRenderer.invoke('terminal:write', id, data),
  resizeTerminal: (id, cols, rows) => ipcRenderer.invoke('terminal:resize', id, cols, rows),
  killTerminal: (id) => ipcRenderer.invoke('terminal:kill', id),
  onTerminalData: (id, callback) => {
    const channel = `terminal:data:${id}`;
    const handler = (_, data) => callback(data);
    ipcRenderer.on(channel, handler);
    return () => ipcRenderer.removeListener(channel, handler);
  },
  onTerminalExit: (id, callback) => {
    const channel = `terminal:exit:${id}`;
    const handler = () => callback();
    ipcRenderer.on(channel, handler);
    return () => ipcRenderer.removeListener(channel, handler);
  },

  // App
  getAppPath: (name) => ipcRenderer.invoke('app:get-path', name),
  getAppVersion: () => ipcRenderer.invoke('app:get-version'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  getMonacoPath: () => ipcRenderer.invoke('monaco:get-path'),

  // Menu events
  onMenu: (channel, callback) => {
    ipcRenderer.on(channel, callback);
    return () => ipcRenderer.removeListener(channel, callback);
  }
});
