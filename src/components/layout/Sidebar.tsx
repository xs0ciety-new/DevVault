import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  FlaskConical,
  FileCode2,
  Star,
  History,
  Settings,
  BookOpen,
  Download,
  X,
  WifiOff,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DevVaultLogo } from '../ui/Icons';
import { useAppStore } from '../../stores/useAppStore';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore Tools', icon: LayoutGrid },
  { to: '/playground', label: 'Playground', icon: FlaskConical },
  { to: '/snippets', label: 'Snippets', icon: FileCode2 },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About & Docs', icon: BookOpen },
];

export function Sidebar() {
  const { mobileDrawerOpen, setMobileDrawerOpen, isOffline, pushToast } = useAppStore();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [hideInstallCard, setHideInstallCard] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        pushToast('DevVault installed as an app');
        setHideInstallCard(true);
      }
      setInstallPrompt(null);
    } else {
      pushToast('Use browser menu → "Install app" or "Add to Home Screen"', 'info');
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#121310] border-r border-line">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-line/70">
        <button
          type="button"
          onClick={() => {
            navigate('/');
            setMobileDrawerOpen(false);
          }}
          className="flex items-center gap-3 text-left"
        >
          <DevVaultLogo className="w-8 h-8 shrink-0" />
          <div className="leading-tight">
            <div className="font-heading font-bold text-lg text-ink tracking-tight">DevVault</div>
            <div className="text-[11px] text-muted">Tools. Build. Simplify.</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          className="lg:hidden p-1.5 text-muted hover:text-ink"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileDrawerOpen(false)}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors border ${
                isActive
                  ? 'bg-accent text-[#10110F] border-black shadow-brutal-sm font-semibold'
                  : 'text-muted border-transparent hover:text-ink hover:bg-card hover:border-line'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Install & Status */}
      <div className="p-3 space-y-3 border-t border-line/70">
        {!hideInstallCard && (
          <div className="relative bg-card border border-line p-3">
            <button
              type="button"
              onClick={() => setHideInstallCard(true)}
              className="absolute top-2 right-2 text-muted hover:text-ink"
              aria-label="Dismiss install card"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-2 text-accent text-xs font-heading font-semibold mb-1">
              <Download className="w-3.5 h-3.5" />
              <span>Install DevVault</span>
            </div>
            <p className="text-[11px] text-muted leading-snug mb-2.5">
              Works offline directly from your desktop or home screen.
            </p>
            <button
              type="button"
              onClick={handleInstall}
              className="w-full py-1.5 text-xs font-heading font-bold dv-btn-accent"
            >
              Install Now
            </button>
          </div>
        )}

        <div className="flex items-center justify-between px-2.5 py-2 bg-surface border border-line text-[11px]">
          <span className="flex items-center gap-1.5 font-medium">
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-warn" />
                <span className="text-warn">Offline Ready</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                <span className="text-ink">Client-Side Ready</span>
              </>
            )}
          </span>
          <span className="text-muted">v1.0</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/70 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
