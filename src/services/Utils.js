/**
 * Toast utility — Notification system
 */
export function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function logOutput(message) {
  const log = document.getElementById('output-log');
  if (log) {
    const time = new Date().toLocaleTimeString();
    log.textContent += `[${time}] ${message}\n`;
    log.scrollTop = log.scrollHeight;
  }
}

export function getLanguageIcon(language) {
  const icons = {
    javascript: '🟨', typescript: '🔷', html: '🌐', css: '🎨',
    python: '🐍', java: '☕', c: '🔧', cpp: '🔧', json: '📋'
  };
  return icons[language] || '📄';
}
