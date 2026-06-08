/**
 * ExplorerController — File tree and explorer sidebar
 */
export class ExplorerController {
  constructor(fileModel, fileSystemService, sidebarView, editorController) {
    this.fileModel = fileModel;
    this.fs = fileSystemService;
    this.sidebarView = sidebarView;
    this.editorController = editorController;
  }

  async renderTree() {
    const root = this.fileModel.rootPath;
    if (!root) return;

    this.sidebarView.setTitle('EXPLORER');
    this.sidebarView.setContent('<div id="file-tree-root"></div>');
    const container = document.getElementById('file-tree-root');
    await this._renderDir(container, root, 0);
  }

  async _renderDir(container, dirPath, depth) {
    const entries = await this.fileModel.getDirectoryContents(dirPath);
    this.sidebarView.renderFileTree(
      container,
      entries,
      depth,
      this.fileModel,
      (filePath) => this.editorController.openFile(filePath),
      async (dirPath) => {
        this.fileModel.toggleDir(dirPath);
        await this.renderTree();
      }
    );

    for (const entry of entries) {
      if (entry.isDirectory && this.fileModel.isExpanded(entry.path)) {
        const childContainer = container.querySelector(`[data-parent="${entry.path}"]`);
        if (childContainer) {
          await this._renderDir(childContainer, entry.path, depth + 1);
        }
      }
    }
  }

  async createFile() {
    const root = this.fileModel.rootPath;
    if (!root) return;
    const name = prompt('File name:');
    if (!name) return;
    const filePath = await this.fs.createFile(root, name);
    await this.renderTree();
    await this.editorController.openFile(filePath);
  }

  async createFolder() {
    const root = this.fileModel.rootPath;
    if (!root) return;
    const name = prompt('Folder name:');
    if (!name) return;
    await this.fs.createFolder(root, name);
    this.fileModel.invalidateCache(root);
    await this.renderTree();
  }

  refresh() {
    this.fileModel.invalidateCache();
    this.renderTree();
  }
}
