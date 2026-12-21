import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Home, LayoutGrid, FlaskConical, FileCode2, Star } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { ToastContainer } from '../ui/Toast';
import { useAppStore } from '../../stores/useAppStore';

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Tools', icon: LayoutGrid },
  { to: '/playground', label: 'Play', icon: FlaskConical },
  { to: '/snippets', label: 'Snippets', icon: FileCode2 },
  { to: '/favorites', label: 'Saved', icon: Star },
];

export function AppShell() {
  const setOffline = useAppStore((s) => s.setOffline);

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [setOffline]);

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 px-4 lg:px-6 py-5 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <footer className="hidden lg:flex items-center justify-between px-6 py-3 border-t border-line/70 text-xs text-muted bg-surface/60">
          <span>DevVault — 100% client-side developer toolkit. Zero server calls.</span>
          <span className="font-mono">React 19 · TypeScript · Tailwind · Web Crypto</span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden flex items-center justify-around h-16 dv-glass border-t border-line"
        aria-label="Mobile navigation"
      >
        {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10px] font-medium transition-colors ${
                isActive ? 'text-accent' : 'text-muted'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <CommandPalette />
      <ToastContainer />
    </div>
  );
}
