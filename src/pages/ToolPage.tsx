import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getToolById } from '../tools/registry';
import { ToolWorkspaceView } from '../components/workspace/ToolWorkspaceView';
import { MultiToolTabBar } from '../components/workspace/MultiToolTabBar';

export function ToolPage() {
  const { toolId } = useParams();
  const tool = toolId ? getToolById(toolId) : undefined;

  if (!tool) {
    return (
      <div className="p-10 bg-surface border border-line text-center space-y-4">
        <h1 className="font-heading font-bold text-2xl text-ink">Tool not found</h1>
        <p className="text-sm text-muted">The requested utility does not exist in DevVault.</p>
        <Link to="/explore" className="inline-flex items-center gap-2 px-4 py-2 text-xs font-heading font-bold dv-btn-accent">
          <ArrowLeft className="w-4 h-4" /> Browse all tools
        </Link>
      </div>
    );
  }

  return (
    <div>
      <MultiToolTabBar />
      <ToolWorkspaceView tool={tool} />
    </div>
  );
}
