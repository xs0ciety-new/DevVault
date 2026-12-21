import { ShieldCheck, Cpu, HardDrive, WifiOff } from 'lucide-react';
import { ALL_TOOLS, CATEGORIES } from '../tools/registry';

export function AboutPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">About & Documentation</h1>
        <p className="text-sm text-muted mt-1">
          DevVault is a client-side developer utility platform built for speed, privacy, and offline reliability.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface border border-line p-5 space-y-2">
          <Cpu className="w-5 h-5 text-accent" />
          <h2 className="font-heading font-bold text-base text-ink">{ALL_TOOLS.length} Native Browser Tools</h2>
          <p className="text-xs text-muted leading-relaxed">
            Organized across {CATEGORIES.length} modular categories with a central registry, reusable workspaces, and independent tab drafts.
          </p>
        </div>
        <div className="bg-surface border border-line p-5 space-y-2">
          <ShieldCheck className="w-5 h-5 text-accent" />
          <h2 className="font-heading font-bold text-base text-ink">Security Architecture</h2>
          <p className="text-xs text-muted leading-relaxed">
            Zero eval() calls, strict Content-Security-Policy headers, DOMPurify sanitization for Markdown, sandboxed iframes (no scripts) for HTML preview, and native Web Crypto API for hashing and HMAC.
          </p>
        </div>
        <div className="bg-surface border border-line p-5 space-y-2">
          <HardDrive className="w-5 h-5 text-accent" />
          <h2 className="font-heading font-bold text-base text-ink">Local Persistence</h2>
          <p className="text-xs text-muted leading-relaxed">
            Preferences, favorites, and open tabs persist in localStorage. Snippets and explicit tool run history persist in IndexedDB.
          </p>
        </div>
        <div className="bg-surface border border-line p-5 space-y-2">
          <WifiOff className="w-5 h-5 text-accent" />
          <h2 className="font-heading font-bold text-base text-ink">Offline PWA Support</h2>
          <p className="text-xs text-muted leading-relaxed">
            A service worker caches the app shell and static assets so DevVault continues running without an active internet connection.
          </p>
        </div>
      </div>

      <section className="bg-surface border border-line p-5 space-y-3">
        <h2 className="font-heading font-bold text-base text-ink">Keyboard Shortcuts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            ['Ctrl / Cmd + K', 'Open global command palette'],
            ['Ctrl / Cmd + Enter', 'Run active tool and log to history'],
            ['Tab', 'Insert 2 spaces inside any editor'],
            ['Esc', 'Close command palette / dialogs'],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between bg-card border border-line px-3 py-2">
              <kbd className="font-mono text-accent">{key}</kbd>
              <span className="text-muted">{desc}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
