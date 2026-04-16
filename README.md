# SnipVault

A personal code snippet manager for developers. Save, search, and copy your reusable code blocks — with syntax highlighting for over 20 languages, tag-based filtering, and full offline support through IndexedDB.

Built for **DevStack Agency** — a software consultancy that needed a private, lightweight alternative to GitHub Gist for their internal team to store and retrieve frequently used code patterns.

---

## Features

- Save snippets with a title, language, description, and tags
- Syntax highlighting powered by Prism.js for 20+ languages
- One-click copy to clipboard with visual confirmation
- Instant search across title, description, tags, and code content
- Filter by language via a dropdown
- Filter by tag via clickable tag pills in the sidebar
- Persistent storage using IndexedDB — data survives browser restarts
- Export all snippets as a `.json` file for backup
- Import snippets from a previously exported `.json` file
- Swipe-to-delete with a confirmation step
- Long-press a snippet card to edit it

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Syntax highlighting | Prism.js |
| Storage | IndexedDB (via native browser API) |
| Icons | Lucide React |
| State | React hooks + custom `useSnippets` hook |

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm

### Setup

```bash
# 1. Navigate into the project folder
cd snipvault

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open `http://localhost:5173` in your browser.

### Build for production

```bash
npm run build
```

---

## Project Structure

```
snipvault/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── App.jsx                    # Root layout, filters, import/export logic
    ├── main.jsx                   # React entry point
    ├── index.css                  # Tailwind directives + Prism.js theme overrides
    ├── hooks/
    │   └── useSnippets.js         # Custom hook — load, add, update, delete via IndexedDB
    ├── utils/
    │   ├── db.js                  # IndexedDB wrapper + JSON export/import helpers
    │   └── languages.js           # Supported language list + dot colors
    └── components/
        ├── SnippetList.jsx        # Sidebar list of snippet cards
        ├── SnippetEditor.jsx      # Create / edit form with tag input
        └── SnippetDetail.jsx      # Detail view with Prism highlighting + copy button
```

---

## Supported Languages

JavaScript, TypeScript, JSX, TSX, Python, Java, Kotlin, Dart, C++, C, C#, Go, Rust, PHP, Swift, Ruby, Bash, SQL, CSS, HTML, JSON, YAML, Markdown

---

## Notes

- All data is stored locally in IndexedDB — nothing is sent to a server
- Exported JSON files are compatible with the import feature for backup and migration
- Tags are normalized to lowercase with hyphens (e.g. `My Tag` becomes `my-tag`)

---

*Developed by [@TENARX0](https://github.com/TENARX0)*
