/**
 * AIPanelView — AI assistant chat interface
 */
export class AIPanelView {
  constructor() {
    this.panel = document.getElementById('ai-panel');
    this.chat = document.getElementById('ai-chat');
    this.input = document.getElementById('ai-input');
    this.btnSend = document.getElementById('btn-ai-send');
    this.btnClose = document.getElementById('btn-close-ai');
  }

  show() {
    this.panel.classList.remove('hidden');
  }

  hide() {
    this.panel.classList.add('hidden');
  }

  toggle(show) {
    this.panel.classList.toggle('hidden', !show);
  }

  addMessage(content, role = 'assistant') {
    const msg = document.createElement('div');
    msg.className = `ai-message ${role}`;

    const formatted = this._formatMessage(content);
    msg.innerHTML = formatted;
    this.chat.appendChild(msg);
    this.chat.scrollTop = this.chat.scrollHeight;
  }

  addTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'ai-message assistant';
    indicator.id = 'ai-typing';
    indicator.textContent = 'Thinking…';
    this.chat.appendChild(indicator);
    this.chat.scrollTop = this.chat.scrollHeight;
  }

  removeTypingIndicator() {
    document.getElementById('ai-typing')?.remove();
  }

  clearChat() {
    this.chat.innerHTML = '';
  }

  getInput() {
    return this.input.value.trim();
  }

  clearInput() {
    this.input.value = '';
  }

  onSend(callback) {
    this.btnSend.addEventListener('click', callback);
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        callback();
      }
    });
  }

  onClose(callback) {
    this.btnClose.addEventListener('click', callback);
  }

  onQuickAction(callback) {
    document.querySelectorAll('.ai-action').forEach((btn) => {
      btn.addEventListener('click', () => callback(btn.dataset.action));
    });
  }

  _formatMessage(content) {
    return content
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<div class="code-block">$2</div>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }
}
