/**
 * WelcomeView — Welcome screen rendering
 */
export class WelcomeView {
  constructor() {
    this.screen = document.getElementById('welcome-screen');
    this.recentList = document.getElementById('recent-list');
    this.btnOpenFolder = document.getElementById('btn-open-folder');
    this.btnNewFile = document.getElementById('btn-new-file');
  }

  show() {
    this.screen.classList.remove('hidden');
  }

  hide() {
    this.screen.classList.add('hidden');
  }

  renderRecentProjects(projects) {
    this.recentList.innerHTML = '';
    if (!projects.length) {
      this.recentList.innerHTML = '<li style="color:var(--text-muted);cursor:default;">No recent projects</li>';
      return;
    }
    projects.forEach((project) => {
      const li = document.createElement('li');
      const name = project.split(/[/\\]/).pop();
      li.innerHTML = `<span>📁</span> <span>${name}</span>`;
      li.title = project;
      li.dataset.path = project;
      this.recentList.appendChild(li);
    });
  }

  onOpenFolder(callback) {
    this.btnOpenFolder.addEventListener('click', callback);
  }

  onNewFile(callback) {
    this.btnNewFile.addEventListener('click', callback);
  }

  onRecentClick(callback) {
    this.recentList.addEventListener('click', (e) => {
      const li = e.target.closest('li[data-path]');
      if (li) callback(li.dataset.path);
    });
  }
}
