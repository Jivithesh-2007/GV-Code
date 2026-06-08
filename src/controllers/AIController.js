/**
 * AIController — AI assistant panel logic
 */
export class AIController {
  constructor(aiService, aiPanelView, editorController) {
    this.aiService = aiService;
    this.aiPanelView = aiPanelView;
    this.editorController = editorController;
    this.isProcessing = false;
  }

  init() {
    this.aiPanelView.onSend(() => this.handleSend());
    this.aiPanelView.onClose(() => this.aiPanelView.hide());
    this.aiPanelView.onQuickAction((action) => this.handleQuickAction(action));

    this.aiPanelView.addMessage(
      "Hello! I'm your GV-Code AI assistant. I can explain code, fix bugs, refactor, and generate functions. How can I help?",
      'assistant'
    );
  }

  show() {
    this.aiPanelView.show();
  }

  hide() {
    this.aiPanelView.hide();
  }

  toggle(show) {
    this.aiPanelView.toggle(show);
  }

  async handleSend() {
    const message = this.aiPanelView.getInput();
    if (!message || this.isProcessing) return;

    this.aiPanelView.clearInput();
    this.aiPanelView.addMessage(message, 'user');
    this.isProcessing = true;
    this.aiPanelView.addTypingIndicator();

    try {
      const response = await this.aiService.chat(message);
      this.aiPanelView.removeTypingIndicator();
      this.aiPanelView.addMessage(response, 'assistant');
    } catch (err) {
      this.aiPanelView.removeTypingIndicator();
      this.aiPanelView.addMessage(`Error: ${err.message}`, 'assistant');
    }

    this.isProcessing = false;
  }

  async handleQuickAction(action) {
    const code = this.editorController.getSelectedCode();
    const language = this.editorController.getActiveLanguage();

    if (!code && action !== 'generate') {
      this.aiPanelView.addMessage('Please select code in the editor or open a file first.', 'assistant');
      return;
    }

    this.isProcessing = true;
    this.aiPanelView.addTypingIndicator();

    const actionLabels = {
      explain: 'Explaining code…',
      fix: 'Analyzing for bugs…',
      refactor: 'Refactoring code…',
      generate: 'Generating function…'
    };

    this.aiPanelView.addMessage(actionLabels[action] || 'Processing…', 'user');

    try {
      let response;
      switch (action) {
        case 'explain':
          response = await this.aiService.explainCode(code, language);
          break;
        case 'fix':
          response = await this.aiService.fixBugs(code, language);
          break;
        case 'refactor':
          response = await this.aiService.refactorCode(code, language);
          break;
        case 'generate':
          response = await this.aiService.generateFunction(
            this.aiPanelView.getInput() || 'a utility function',
            language === 'plaintext' ? 'javascript' : language
          );
          break;
      }

      this.aiPanelView.removeTypingIndicator();
      this.aiPanelView.addMessage(response, 'assistant');
    } catch (err) {
      this.aiPanelView.removeTypingIndicator();
      this.aiPanelView.addMessage(`Error: ${err.message}`, 'assistant');
    }

    this.isProcessing = false;
  }

  configureProvider(settings) {
    this.aiService.setProvider(settings.aiProvider, {
      apiKey: settings.aiApiKey,
      model: settings.aiModel
    });
  }
}
