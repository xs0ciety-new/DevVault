import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4 bg-surface border border-line p-8">
      <div className="font-heading font-bold text-6xl text-accent leading-none">404</div>
      <h1 className="font-heading font-bold text-2xl text-ink">Route not found</h1>
      <p className="text-sm text-muted max-w-md">
        This page does not exist in DevVault. Return to the dashboard or browse all utilities.
      </p>
      <div className="flex gap-3 pt-2">
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 text-xs font-heading font-bold dv-btn-accent">
          <ArrowLeft className="w-3.5 h-3.5" /> Back Home
        </Link>
        <Link to="/explore" className="inline-flex items-center gap-2 px-4 py-2 text-xs dv-btn-surface">
          Explore Tools
        </Link>
      </div>
    </div>
  );
}
