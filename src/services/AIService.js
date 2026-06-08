/**
 * AIService — Modular AI backend integration
 * Supports mock provider out of the box; swap provider for real API
 */
export class AIService {
  constructor() {
    this.providers = {
      mock: new MockAIProvider(),
      openai: new OpenAIProvider(),
      anthropic: new AnthropicProvider()
    };
    this.activeProvider = 'mock';
    this.conversationHistory = [];
  }

  setProvider(name, config = {}) {
    if (this.providers[name]) {
      this.activeProvider = name;
      this.providers[name].configure(config);
    }
  }

  getProvider() {
    return this.providers[this.activeProvider];
  }

  async chat(message, context = {}) {
    const provider = this.getProvider();
    this.conversationHistory.push({ role: 'user', content: message });

    const response = await provider.complete(message, {
      ...context,
      history: this.conversationHistory.slice(-10)
    });

    this.conversationHistory.push({ role: 'assistant', content: response });
    return response;
  }

  async explainCode(code, language) {
    return this.chat(`Explain this ${language} code in detail:\n\`\`\`${language}\n${code}\n\`\`\``, { action: 'explain' });
  }

  async fixBugs(code, language, errorMsg = '') {
    const prompt = errorMsg
      ? `Fix the bugs in this ${language} code. Error: ${errorMsg}\n\`\`\`${language}\n${code}\n\`\`\``
      : `Find and fix any bugs in this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``;
    return this.chat(prompt, { action: 'fix' });
  }

  async refactorCode(code, language) {
    return this.chat(`Refactor this ${language} code for better readability and performance:\n\`\`\`${language}\n${code}\n\`\`\``, { action: 'refactor' });
  }

  async generateFunction(description, language) {
    return this.chat(`Generate a ${language} function: ${description}`, { action: 'generate' });
  }

  clearHistory() {
    this.conversationHistory = [];
  }
}

class MockAIProvider {
  configure() {}

  async complete(message, context = {}) {
    await this._delay(600 + Math.random() * 800);

    const action = context.action || 'chat';
    const responses = {
      explain: this._explainResponse(message),
      fix: this._fixResponse(message),
      refactor: this._refactorResponse(message),
      generate: this._generateResponse(message),
      chat: this._chatResponse(message)
    };

    return responses[action] || responses.chat;
  }

  _delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  _explainResponse(message) {
    return `Here's a breakdown of your code:

**Overview:** This code defines logic that processes data and returns results.

**Key Components:**
1. **Function signature** — Defines inputs and return type
2. **Core logic** — Implements the main algorithm
3. **Error handling** — Manages edge cases gracefully

**Best Practices Applied:**
- Clear naming conventions
- Single responsibility principle
- Proper type handling

Would you like me to suggest improvements or explain any specific part in more detail?`;
  }

  _fixResponse(message) {
    return `I found potential issues in your code. Here's the corrected version:

\`\`\`javascript
// Fixed version with proper error handling
function processData(input) {
  if (!input || typeof input !== 'object') {
    throw new TypeError('Input must be a valid object');
  }
  
  const result = Object.entries(input)
    .filter(([_, value]) => value != null)
    .reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});
    
  return result;
}
\`\`\`

**Changes made:**
- Added input validation
- Fixed null/undefined handling
- Improved reduce accumulator initialization`;
  }

  _refactorResponse(message) {
    return `Here's a refactored version with improved structure:

\`\`\`javascript
// Refactored with better separation of concerns
const validateInput = (input) => {
  if (!input) throw new Error('Input required');
  return input;
};

const transform = (data) => {
  return Object.fromEntries(
    Object.entries(data).filter(([, v]) => v != null)
  );
};

const processData = (input) => transform(validateInput(input));
\`\`\`

**Improvements:**
- Extracted validation into separate function
- Used modern array methods
- Improved readability with named functions`;
  }

  _generateResponse(message) {
    return `Here's the generated function based on your description:

\`\`\`javascript
/**
 * Processes the input according to specifications
 * @param {Array} items - Input items to process
 * @param {Object} options - Configuration options
 * @returns {Array} Processed results
 */
async function processItems(items, options = {}) {
  const { filter = () => true, transform = (x) => x, limit = Infinity } = options;
  
  const results = [];
  for (const item of items) {
    if (!filter(item)) continue;
    results.push(await transform(item));
    if (results.length >= limit) break;
  }
  
  return results;
}
\`\`\`

This function is flexible, well-documented, and handles edge cases.`;
  }

  _chatResponse(message) {
    const lower = message.toLowerCase();
    if (lower.includes('hello') || lower.includes('hi')) {
      return "Hello! I'm your GV-Code AI assistant. I can help you explain code, fix bugs, refactor, and generate functions. How can I help you today?";
    }
    if (lower.includes('help')) {
      return `I can assist you with:

• **Explain Code** — Understand what your code does
• **Fix Bugs** — Identify and resolve issues
• **Refactor** — Improve code quality and structure
• **Generate** — Create functions from descriptions
• **Chat** — Ask any coding question

Use the quick action buttons or type your question below!`;
    }
    return `Based on your question about "${message.slice(0, 60)}...", here's my analysis:

This is a common pattern in modern development. I'd recommend:

1. Review the current implementation for edge cases
2. Consider adding proper error handling
3. Write unit tests to verify behavior
4. Document the public API

Would you like me to dive deeper into any of these areas?`;
  }
}

class OpenAIProvider {
  configure(config) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'gpt-4';
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
  }

  async complete(message, context = {}) {
    if (!this.apiKey) {
      return '⚠️ OpenAI API key not configured. Go to Settings → AI to add your API key.';
    }
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: 'You are GV-Code AI, a helpful coding assistant.' },
            ...(context.history || []),
            { role: 'user', content: message }
          ]
        })
      });
      const data = await response.json();
      return data.choices?.[0]?.message?.content || 'No response received.';
    } catch (err) {
      return `Error connecting to OpenAI: ${err.message}`;
    }
  }
}

class AnthropicProvider {
  configure(config) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'claude-3-sonnet-20240229';
  }

  async complete(message, context = {}) {
    if (!this.apiKey) {
      return '⚠️ Anthropic API key not configured. Go to Settings → AI to add your API key.';
    }
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 4096,
          messages: [{ role: 'user', content: message }]
        })
      });
      const data = await response.json();
      return data.content?.[0]?.text || 'No response received.';
    } catch (err) {
      return `Error connecting to Anthropic: ${err.message}`;
    }
  }
}
