import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { getToolById } from '../tools/registry';
import { useAppStore } from '../stores/useAppStore';
import { CategoryIcon } from '../components/ui/Icons';

export function FavoritesPage() {
  const { favorites, recents, toggleFavorite, openTab } = useAppStore();
  const navigate = useNavigate();

  const favTools = favorites.map((id) => getToolById(id)).filter(Boolean);
  const recentTools = recents.map((id) => getToolById(id)).filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">Favorites</h1>
        <p className="text-sm text-muted mt-0.5">Pinned tools stored locally in your browser.</p>
      </div>

      {favTools.length === 0 ? (
        <div className="p-10 bg-surface border border-line text-center space-y-3">
          <p className="text-sm text-muted">You have not pinned any tools yet.</p>
          <Link to="/explore" className="inline-flex items-center gap-2 px-4 py-2 text-xs font-heading font-bold dv-btn-accent">
            Explore Tools <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {favTools.map((tool) =>
            tool ? (
              <div key={tool.id} className="bg-card border border-line p-4 dv-card-hover flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 flex items-center justify-center bg-bg border border-line text-accent">
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.id)}
                      className="p-1 text-accent"
                      aria-label={`Remove ${tool.name} from favorites`}
                    >
                      <Star className="w-4 h-4 fill-accent" />
                    </button>
                  </div>
                  <h2 className="font-heading font-bold text-base text-ink">{tool.name}</h2>
                  <p className="text-xs text-muted">{tool.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    openTab(tool.id);
                    navigate(`/tool/${tool.id}`);
                  }}
                  className="self-end inline-flex items-center gap-1 text-xs font-heading font-semibold text-accent hover:underline"
                >
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : null
          )}
        </div>
      )}

      {recentTools.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="font-heading font-bold text-lg text-ink">Recently Used</h2>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) =>
              tool ? (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigate(`/tool/${tool.id}`)}
                  className="px-3 py-1.5 bg-surface border border-line text-xs text-ink hover:border-accent"
                >
                  {tool.name}
                </button>
              ) : null
            )}
          </div>
        </section>
      )}
    </div>
  );
}
