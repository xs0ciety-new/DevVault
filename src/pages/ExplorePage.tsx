import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Star, ArrowRight } from 'lucide-react';
import { ALL_TOOLS, CATEGORIES, searchTools } from '../tools/registry';
import { CategoryIcon } from '../components/ui/Icons';
import { useAppStore } from '../stores/useAppStore';
import type { ToolCategory } from '../types';

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const initialCat = (params.get('category') as ToolCategory | 'all') || 'all';
  const [category, setCategory] = useState<ToolCategory | 'all'>(initialCat);
  const [query, setQuery] = useState('');
  const { favorites, toggleFavorite, openTab } = useAppStore();
  const navigate = useNavigate();

  const filtered = useMemo(() => searchTools(query, category), [query, category]);

  const handleCat = (cat: ToolCategory | 'all') => {
    setCategory(cat);
    if (cat === 'all') setParams({});
    else setParams({ category: cat });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">Explore Tools</h1>
          <p className="text-sm text-muted mt-0.5">
            {ALL_TOOLS.length} browser-native utilities across {CATEGORIES.length} categories.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or keyword..."
            className="w-full pl-9 pr-3 py-2 bg-surface border border-line text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => handleCat('all')}
          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors ${
            category === 'all'
              ? 'bg-accent text-[#10110F] border-black font-semibold shadow-brutal-sm'
              : 'bg-surface border-line text-muted hover:text-ink'
          }`}
        >
          All ({ALL_TOOLS.length})
        </button>
        {CATEGORIES.map((c) => {
          const count = ALL_TOOLS.filter((t) => t.category === c.id).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCat(c.id)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors ${
                category === c.id
                  ? 'bg-accent text-[#10110F] border-black font-semibold shadow-brutal-sm'
                  : 'bg-surface border-line text-muted hover:text-ink'
              }`}
            >
              {c.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-line text-sm text-muted">
          No tools found matching &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((tool) => {
            const isFav = favorites.includes(tool.id);
            return (
              <div
                key={tool.id}
                className="group bg-card border border-line p-4 dv-card-hover flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 flex items-center justify-center bg-bg border border-line text-accent">
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.id)}
                      className="p-1 text-muted hover:text-accent"
                      aria-label={`Favorite ${tool.name}`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-accent text-accent' : ''}`} />
                    </button>
                  </div>
                  <h2 className="font-heading font-bold text-base text-ink">{tool.name}</h2>
                  <p className="text-xs text-muted leading-relaxed">{tool.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-line/60">
                  <span className="text-[11px] font-mono text-muted capitalize">{tool.category}</span>
                  <button
                    type="button"
                    onClick={() => {
                      openTab(tool.id);
                      navigate(`/tool/${tool.id}`);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-heading font-semibold text-accent hover:underline"
                  >
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
