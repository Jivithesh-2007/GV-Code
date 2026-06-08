/**
 * ActivityBarView — Left activity bar
 */
export class ActivityBarView {
  constructor() {
    this.bar = document.getElementById('activity-bar');
    this.activePanel = 'explorer';
  }

  onPanelSwitch(callback) {
    this.bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.activity-item');
      if (!btn) return;
      const panel = btn.dataset.panel;
      this.setActive(panel);
      callback(panel);
    });
  }

  setActive(panel) {
    this.activePanel = panel;
    this.bar.querySelectorAll('.activity-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.panel === panel);
    });
  }
}
