import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, CornerDownLeft, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { CATEGORIES, searchTools } from '../../tools/registry';
import { CategoryIcon } from '../ui/Icons';
import type { ToolCategory } from '../../types';

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, openTab } = useAppStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => searchTools(query, category).slice(0, 14), [query, category]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setCategory('all');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category]);

  const selectTool = (toolId: string) => {
    openTab(toolId);
    setCommandPaletteOpen(false);
    navigate(`/tool/${toolId}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      selectTool(results[activeIndex].id);
    }
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-2xl bg-surface border border-line shadow-brutal overflow-hidden"
          >
            {/* Input row */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-[#121310]">
              <Search className="w-4 h-4 text-accent shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a tool name or keyword (e.g. jwt, diff, regex, hash)..."
                className="flex-1 bg-transparent text-ink text-sm focus:outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(false)}
                className="text-muted hover:text-ink"
                aria-label="Close command palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category chips */}
            <div className="flex items-center gap-1.5 px-3 py-2 border-b border-line overflow-x-auto bg-surface">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap border transition-colors ${
                  category === 'all'
                    ? 'bg-accent text-[#10110F] border-black font-semibold'
                    : 'bg-card text-muted border-line hover:text-ink'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap border transition-colors ${
                    category === c.id
                      ? 'bg-accent text-[#10110F] border-black font-semibold'
                      : 'bg-card text-muted border-line hover:text-ink'
                  }`}
                >
                  {c.shortName}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="max-h-[360px] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">
                  No tools match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((tool, idx) => (
                  <button
                    key={tool.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectTool(tool.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left border transition-colors ${
                      idx === activeIndex
                        ? 'bg-card border-accent text-ink'
                        : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    <div className="w-8 h-8 flex items-center justify-center bg-bg border border-line text-accent shrink-0">
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-heading font-semibold text-ink truncate">
                        {tool.name}
                      </div>
                      <div className="text-xs text-muted truncate">{tool.description}</div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-muted shrink-0">
                      <span className="capitalize">{tool.category}</span>
                      {idx === activeIndex && <CornerDownLeft className="w-3.5 h-3.5 text-accent" />}
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#121310] border-t border-line text-[11px] text-muted">
              <span>Use ↑ ↓ arrows to navigate</span>
              <span>Enter to open · Esc to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
