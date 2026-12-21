import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Copy, ArrowUpRight } from 'lucide-react';
import { clearHistoryDB, listHistory, removeHistoryEntry } from '../services/db';
import { copyToClipboard } from '../services/exportImport';
import { useAppStore } from '../stores/useAppStore';
import type { HistoryItem } from '../types';

export function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const pushToast = useAppStore((s) => s.pushToast);
  const navigate = useNavigate();

  const reload = async () => {
    setItems(await listHistory(60));
  };

  useEffect(() => {
    reload();
  }, []);

  const handleClearAll = async () => {
    await clearHistoryDB();
    setItems([]);
    pushToast('History cleared', 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">History</h1>
          <p className="text-sm text-muted mt-0.5">
            Local execution log stored in IndexedDB when you click Run (Ctrl + Enter).
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface text-danger border-danger/60"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear History
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-10 bg-surface border border-line text-center text-sm text-muted">
          No tool runs recorded yet. Open any tool and press Run (or Ctrl + Enter) to save an entry.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="bg-card border border-line p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-sm text-ink">{item.toolName}</span>
                  <span className="text-[11px] font-mono text-muted">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await copyToClipboard(item.output);
                      pushToast('Output copied');
                    }}
                    className="p-1.5 bg-surface border border-line text-muted hover:text-accent"
                    aria-label="Copy output"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/tool/${item.toolId}`)}
                    className="p-1.5 bg-surface border border-line text-muted hover:text-ink"
                    aria-label="Open tool"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await removeHistoryEntry(item.id);
                      reload();
                    }}
                    className="p-1.5 bg-surface border border-line text-muted hover:text-danger"
                    aria-label="Delete history item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#0d0e0c] border border-line p-2 text-muted truncate">
                  IN: {item.inputPreview}
                </div>
                <div className="bg-[#0d0e0c] border border-line p-2 text-accent truncate">
                  OUT: {item.outputPreview}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
