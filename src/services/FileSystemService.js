/**
 * FileSystemService — File operations abstraction
 */
export class FileSystemService {
  constructor(fileModel) {
    this.fileModel = fileModel;
  }

  async openFolder() {
    const folderPath = await window.gvCode.openFolderDialog();
    if (!folderPath) return null;
    this.fileModel.setRoot(folderPath);
    await window.gvCode.addRecentProject(folderPath);
    return folderPath;
  }

  async openFolderPath(folderPath) {
    this.fileModel.setRoot(folderPath);
    await window.gvCode.addRecentProject(folderPath);
    return folderPath;
  }

  async readFile(filePath) {
    return window.gvCode.readFile(filePath);
  }

  async saveFile(filePath, content) {
    await window.gvCode.writeFile(filePath, content);
  }

  async createFile(dirPath, fileName, content = '') {
    const filePath = `${dirPath}/${fileName}`.replace(/\/+/g, '/');
    await window.gvCode.createFile(filePath, content);
    this.fileModel.invalidateCache(dirPath);
    return filePath;
  }

  async createFolder(dirPath, folderName) {
    const folderPath = `${dirPath}/${folderName}`.replace(/\/+/g, '/');
    await window.gvCode.createFile(`${folderPath}/.gitkeep`, '');
    this.fileModel.invalidateCache(dirPath);
    return folderPath;
  }

  async deletePath(targetPath) {
    await window.gvCode.deletePath(targetPath);
    this.fileModel.invalidateCache(this.fileModel.rootPath);
  }

  async renamePath(oldPath, newPath) {
    await window.gvCode.renamePath(oldPath, newPath);
    this.fileModel.invalidateCache(this.fileModel.rootPath);
    return newPath;
  }

  async getRecentProjects() {
    return window.gvCode.getRecentProjects();
  }

  getFileName(filePath) {
    return filePath.split(/[/\\]/).pop();
  }
}
