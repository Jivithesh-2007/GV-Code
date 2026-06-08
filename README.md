# GV-Code

**Code Faster. Build Smarter.**

A production-grade desktop IDE built with Electron, Monaco Editor, and a modular MVC architecture — inspired by Visual Studio Code, Cursor, and JetBrains IDEs.

## Features

- Welcome screen with recent projects
- Explorer sidebar with file tree
- Multi-tab Monaco editor with syntax highlighting
- Search & replace panels
- Git source control panel
- Extension marketplace UI
- Settings & theme manager (6 themes)
- AI assistant panel (mock, OpenAI, Anthropic providers)
- Integrated terminal with multiple tabs
- Command palette
- Status bar with cursor position, language, zoom

## Supported Languages

JavaScript, TypeScript, HTML, CSS, Python, Java, C, C++, JSON, and more.

## Getting Started

```bash
cd GV-Code
npm install
npm start
```

Development mode (opens DevTools):

```bash
npm run dev
```

## Project Structure

```
GV-Code/
├── main.js                 # Electron main process
├── preload.js              # Context bridge API
├── index.html              # Application shell
├── styles.css              # Root stylesheet
├── package.json
├── src/
│   ├── renderer.js         # Renderer entry point
│   ├── controllers/        # MVC controllers
│   ├── models/             # State models
│   ├── views/              # UI views
│   ├── services/           # Business logic services
│   └── styles/             # CSS modules
└── assets/
    └── icons/
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+O` | Open folder |
| `Ctrl+S` | Save file |
| `Ctrl+Shift+S` | Save all |
| `Ctrl+W` | Close tab |
| `Ctrl+F` | Find |
| `Ctrl+H` | Replace |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+\`` | Toggle terminal |
| `Ctrl+Shift+P` | Command palette |

## AI Integration

The AI assistant uses a modular provider system. By default, a mock provider is enabled for demo purposes. Configure OpenAI or Anthropic in **Settings → AI**.

## License

MIT
