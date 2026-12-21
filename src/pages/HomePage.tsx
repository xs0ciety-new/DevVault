import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  FlaskConical,
  Wrench,
  Zap,
  ShieldCheck,
  Copy,
  Sparkles,
  Trash2,
  CheckCircle2,
  FileCode2,
  Star,
  History,
} from 'lucide-react';
import { ALL_TOOLS, CATEGORIES, getToolById, getToolsByCategory } from '../tools/registry';
import { CategoryIcon } from '../components/ui/Icons';
import { useAppStore } from '../stores/useAppStore';
import { copyToClipboard } from '../services/exportImport';

const POPULAR_IDS = [
  'json-formatter',
  'js-formatter',
  'base64-encoder',
  'sha256-hash',
  'qr-code-generator',
  'color-converter',
];

const QUICK_SAMPLE = `{"name":"DevVault","version":"1.0.0","features":["Fast","Secure","Offline"],"status":"active"}`;

export function HomePage() {
  const navigate = useNavigate();
  const { pushToast, openTab } = useAppStore();
  const [selectedCat, setSelectedCat] = useState('json');
  const [miniInput, setMiniInput] = useState(QUICK_SAMPLE);

  let miniOutput = '';
  let miniValid = true;
  let miniError = '';
  if (miniInput.trim()) {
    try {
      miniOutput = JSON.stringify(JSON.parse(miniInput), null, 2);
    } catch (e) {
      miniValid = false;
      miniError = (e as Error).message;
    }
  }

  const popularTools = POPULAR_IDS.map((id) => getToolById(id)).filter(Boolean);

  const openTool = (id: string) => {
    openTab(id);
    navigate(`/tool/${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner matching reference layout */}
      <section className="relative overflow-hidden bg-surface border border-line p-6 lg:p-8 shadow-brutal">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-card border border-line text-xs text-accent font-heading font-semibold">
              <Zap className="w-3.5 h-3.5" />
              <span>Developer Toolkit Platform</span>
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-ink leading-[1.05]">
              Everything Developers Need.{' '}
              <span className="text-accent">One</span> Place.
            </h1>
            <p className="text-sm sm:text-base text-muted max-w-xl">
              Format JSON, decode tokens, test regex, generate hashes, and inspect payloads directly inside your browser with zero server calls.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-heading font-bold dv-btn-accent"
              >
                <span>Explore Tools</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/playground"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-heading font-semibold dv-btn-surface"
              >
                <FlaskConical className="w-4 h-4 text-accent" />
                <span>Open Playground</span>
              </Link>
            </div>
          </div>

          {/* Right Glass Stats Card */}
          <div className="lg:col-span-4 bg-card/90 border border-line p-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 flex items-center justify-center bg-bg border border-line text-accent shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <div className="font-heading font-bold text-xl text-ink leading-none">{ALL_TOOLS.length}+</div>
                <div className="text-xs text-muted mt-0.5">Working Browser Tools</div>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 flex items-center justify-center bg-bg border border-line text-accent shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="font-heading font-bold text-xl text-ink leading-none">100%</div>
                <div className="text-xs text-muted mt-0.5">Client-Side Execution</div>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 flex items-center justify-center bg-bg border border-line text-accent shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-heading font-bold text-xl text-ink leading-none">Offline PWA</div>
                <div className="text-xs text-muted mt-0.5">LocalStorage & IndexedDB</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools Row */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-heading font-bold text-lg text-ink flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block" />
              Popular Tools
            </h2>
            <p className="text-xs text-muted">Most used utilities for everyday engineering workflows.</p>
          </div>
          <Link to="/explore" className="text-xs font-heading font-semibold text-accent hover:underline inline-flex items-center gap-1 shrink-0">
            View All Tools <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {popularTools.map((tool) =>
            tool ? (
              <button
                key={tool.id}
                type="button"
                onClick={() => openTool(tool.id)}
                className="text-left p-4 bg-card border border-line dv-card-hover flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-accent">
                    <CategoryIcon category={tool.category} className="w-6 h-6" />
                  </div>
                  <div className="font-heading font-bold text-sm text-ink leading-snug">{tool.name}</div>
                  <div className="text-[11px] text-muted line-clamp-2">{tool.description}</div>
                </div>
                <div className="flex justify-end">
                  <span className="w-6 h-6 flex items-center justify-center bg-bg border border-line text-muted">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ) : null
          )}
        </div>
      </section>

      {/* Bento Lower Section */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Categories */}
        <div className="xl:col-span-3 bg-surface border border-line p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-sm text-ink">Categories</h2>
            <span className="text-[11px] font-mono text-muted">{CATEGORIES.length}</span>
          </div>
          <div className="space-y-1">
            {CATEGORIES.map((cat) => {
              const count = getToolsByCategory(cat.id).length;
              const active = selectedCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat.id);
                    navigate(`/explore?category=${cat.id}`);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs border transition-colors ${
                    active
                      ? 'bg-accent text-[#10110F] border-black font-semibold shadow-brutal-sm'
                      : 'bg-card/50 text-ink border-transparent hover:border-line'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <CategoryIcon category={cat.id} className={`w-4 h-4 shrink-0 ${active ? 'text-[#10110F]' : 'text-accent'}`} />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className={`font-mono ${active ? 'text-[#10110F]' : 'text-muted'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Live JSON Formatter Mini-Workspace */}
        <div className="xl:col-span-6 bg-surface border border-line p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading font-bold text-base text-ink">Quick JSON Formatter</h2>
              <p className="text-[11px] text-muted">Validate and beautify JSON right here.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMiniInput(QUICK_SAMPLE)}
                className="px-2.5 py-1.5 text-[11px] dv-btn-surface inline-flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-accent" /> Sample
              </button>
              <button
                type="button"
                onClick={() => setMiniInput('')}
                className="px-2.5 py-1.5 text-[11px] dv-btn-surface inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!miniOutput) return;
                  await copyToClipboard(miniOutput);
                  pushToast('Formatted JSON copied');
                }}
                disabled={!miniOutput}
                className="px-2.5 py-1.5 text-[11px] font-heading font-bold dv-btn-accent inline-flex items-center gap-1 disabled:opacity-40"
              >
                <Copy className="w-3 h-3" /> Copy Result
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              value={miniInput}
              onChange={(e) => setMiniInput(e.target.value)}
              spellCheck={false}
              aria-label="Quick JSON input"
              className={`code-area h-56 w-full p-3 bg-[#0d0e0c] border text-xs text-ink resize-none focus:outline-none ${
                miniValid ? 'border-line focus:border-accent' : 'border-danger'
              }`}
              placeholder="Paste JSON..."
            />
            <textarea
              readOnly
              value={miniValid ? miniOutput : miniError}
              spellCheck={false}
              aria-label="Quick JSON output"
              className={`code-area h-56 w-full p-3 bg-[#0d0e0c] border text-xs resize-none focus:outline-none ${
                miniValid ? 'border-line text-accent' : 'border-danger text-danger'
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className={`inline-flex items-center gap-1.5 ${miniValid ? 'text-accent' : 'text-danger'}`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {miniValid ? `Valid JSON · ${miniOutput.split('\n').length} lines` : 'Invalid JSON'}
            </span>
            <button
              type="button"
              onClick={() => openTool('json-formatter')}
              className="text-muted hover:text-accent transition-colors"
            >
              Open full workspace →
            </button>
          </div>
        </div>

        {/* Right: Quick Actions & Keyboard Shortcuts */}
        <div className="xl:col-span-3 space-y-4">
          <div className="bg-surface border border-line p-4 space-y-3">
            <h2 className="font-heading font-bold text-sm text-ink flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-accent" /> Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/playground" className="p-2.5 bg-card border border-line hover:border-accent text-xs font-medium flex items-center gap-2">
                <FlaskConical className="w-3.5 h-3.5 text-accent" /> Playground
              </Link>
              <Link to="/snippets" className="p-2.5 bg-card border border-line hover:border-accent text-xs font-medium flex items-center gap-2">
                <FileCode2 className="w-3.5 h-3.5 text-accent" /> Snippets
              </Link>
              <Link to="/favorites" className="p-2.5 bg-card border border-line hover:border-accent text-xs font-medium flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-accent" /> Favorites
              </Link>
              <Link to="/history" className="p-2.5 bg-card border border-line hover:border-accent text-xs font-medium flex items-center gap-2">
                <History className="w-3.5 h-3.5 text-accent" /> History
              </Link>
            </div>
          </div>

          <div className="bg-surface border border-line p-4 space-y-2.5">
            <h2 className="font-heading font-bold text-sm text-ink">Keyboard Shortcuts</h2>
            <div className="space-y-2 text-xs">
              {[
                { key: 'Ctrl + K', desc: 'Global Search' },
                { key: 'Ctrl + Enter', desc: 'Run Tool' },
                { key: 'Tab', desc: 'Indent 2 Spaces' },
                { key: 'Esc', desc: 'Close Modal' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2">
                  <kbd className="px-2 py-0.5 bg-card border border-line font-mono text-[11px] text-ink">
                    {item.key}
                  </kbd>
                  <span className="text-muted">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
