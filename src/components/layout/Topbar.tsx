import { Menu, Search, Sun, Moon, WifiOff, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useNavigate } from 'react-router-dom';

export function Topbar() {
  const { setMobileDrawerOpen, setCommandPaletteOpen, prefs, updatePrefs, isOffline } =
    useAppStore();
  const navigate = useNavigate();

  const cycleTheme = () => {
    const order: Array<'dark' | 'dim' | 'contrast'> = ['dark', 'dim', 'contrast'];
    const next = order[(order.indexOf(prefs.theme) + 1) % order.length];
    updatePrefs({ theme: next });
  };

  return (
    <header className="sticky top-0 z-20 h-16 px-4 lg:px-6 flex items-center justify-between gap-3 dv-glass border-b border-line">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="lg:hidden p-2 bg-card border border-line text-ink hover:border-accent"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-2.5 w-full max-w-md px-3.5 py-2 bg-[#121310] border border-line text-muted hover:border-accent hover:text-ink transition-colors text-sm text-left"
          aria-label="Search tools"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="flex-1 truncate">Search 58 tools...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-card border border-line text-muted">
            Ctrl + K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {isOffline && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-[#2a2210] border border-warn text-warn text-xs font-medium">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Offline</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('/about')}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-card border border-line text-xs text-muted hover:text-ink hover:border-accent transition-colors"
          title="100% Client-Side Security"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-accent" />
          <span>Local Only</span>
        </button>

        <button
          type="button"
          onClick={cycleTheme}
          className="p-2 bg-card border border-line text-ink hover:border-accent transition-colors"
          title={`Surface theme: ${prefs.theme} (click to cycle)`}
          aria-label="Cycle surface theme"
        >
          {prefs.theme === 'contrast' ? (
            <Sun className="w-4 h-4 text-accent" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="w-8 h-8 flex items-center justify-center bg-accent text-[#10110F] font-heading font-bold text-xs border border-black shadow-brutal-sm"
          title="Settings"
          aria-label="Open settings"
        >
          DV
        </button>
      </div>
    </header>
  );
}
