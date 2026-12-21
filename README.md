# DevVault

**Tools. Build. Simplify.**

DevVault is a client-side developer toolkit built with React 19, TypeScript, Vite, and Tailwind CSS. Every operation runs locally inside the browser using native Web APIs (`Web Crypto`, `localStorage`, `IndexedDB`, `Clipboard`, `DOMParser`, and sandboxed iframes).

## Features

- **58 working tools** across 7 categories: JSON, Encoder & Decoder, Text, Developer Utilities, Web Utilities, Data & Conversion, and Security Utilities.
- **10 routes**: Home, Explore Tools, Tool Workspace, Playground (5 sandboxes), Snippets, Favorites, History, Settings, About & Docs, and 404.
- **Global Command Palette** (`Ctrl / Cmd + K`) with instant keyword search and category filtering.
- **Multi-tool tabs** preserving temporary input/output drafts while switching utilities.
- **Offline PWA support** with web manifest, service worker app-shell caching, and live offline indicator.
- **Security hardening**: strict Content-Security-Policy (no `eval()` or `unsafe-eval`), DOMPurify sanitization for Markdown, `sandbox=""` iframe for HTML preview, `http/https/mailto` URL allowlisting, and HTTP security header configs for Vercel (`vercel.json`) and Netlify/Cloudflare (`public/_headers`).

## Tech Stack

- React 19, TypeScript, Vite 6, Tailwind CSS 3
- React Router, Zustand, Motion for React, Lucide React
- Papa Parse, date-fns, js-beautify, diff, qrcode, DOMPurify, idb, zod
- Vitest for automated unit & security tests

> **Editor note:** DevVault uses a lightweight custom JetBrains Mono code editor with line numbers, Tab indentation, and `Ctrl + Enter` execution instead of CDN-loaded Monaco Editor so the entire application works reliably offline with a smaller bundle.

## Project Structure

```text
src/
├── components/
│   ├── editor/       # Offline CodeEditor with line numbers
│   ├── layout/       # AppShell, Sidebar, Topbar, CommandPalette
│   ├── ui/           # Icons, Logo, Toast notifications
│   └── workspace/    # ToolWorkspaceView, MultiToolTabBar, custom interactive views
├── pages/            # Home, Explore, Tool, Playground, Snippets, Favorites, History, Settings, About, 404
├── services/         # localStorage, IndexedDB, Web Crypto, DOMPurify sanitization, import/export
├── stores/           # Zustand app store
├── tools/            # Central registry + 7 modular category packs (58 tools total)
├── types/            # Shared TypeScript interfaces
└── __tests__/        # Vitest test suite
```

## Installation

```bash
npm install
npm run dev
```

## Build & Preview

```bash
npm run build
npm run preview
```

## Testing

```bash
npm test
```

## Deployment

DevVault is a static frontend SPA with zero backend dependencies.

- **Vercel**: Push the repo and deploy. `vercel.json` configures SPA rewrites and strict security headers automatically.
- **Netlify / Cloudflare Pages**: Set build command to `npm run build` and output directory to `dist`. `public/_headers` configures security headers automatically.

## Security Checklist

- Zero `eval()`, `new Function()`, or server-side execution of user input.
- Strict CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-src 'none'`).
- HTML preview runs inside `<iframe sandbox="">` with scripts disabled.
- Markdown output is escaped first and sanitized with DOMPurify.
- Cryptography uses native `crypto.subtle` and `crypto.getRandomValues()`.
