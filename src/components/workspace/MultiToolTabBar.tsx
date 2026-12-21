import { useNavigate, useParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { getToolById } from '../../tools/registry';

export function MultiToolTabBar() {
  const { openTabIds, closeTab } = useAppStore();
  const { toolId } = useParams();
  const navigate = useNavigate();

  if (openTabIds.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 border-b border-line">
      {openTabIds.map((id) => {
        const tool = getToolById(id);
        if (!tool) return null;
        const active = id === toolId;
        return (
          <div
            key={id}
            className={`group flex items-center gap-2 px-3 py-1.5 text-xs border whitespace-nowrap transition-colors ${
              active
                ? 'bg-accent text-[#10110F] border-black font-semibold shadow-brutal-sm'
                : 'bg-surface text-muted border-line hover:text-ink hover:border-accent'
            }`}
          >
            <button type="button" onClick={() => navigate(`/tool/${id}`)}>
              {tool.name}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(id);
                if (active) {
                  const remaining = openTabIds.filter((t) => t !== id);
                  navigate(remaining.length > 0 ? `/tool/${remaining[remaining.length - 1]}` : '/explore');
                }
              }}
              className={active ? 'text-[#10110F]/70 hover:text-black' : 'text-muted hover:text-ink'}
              aria-label={`Close ${tool.name} tab`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
