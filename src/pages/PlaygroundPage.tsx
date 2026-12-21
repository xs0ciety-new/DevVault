import { useState } from 'react';
import { getToolById } from '../tools/registry';
import { ToolWorkspaceView } from '../components/workspace/ToolWorkspaceView';

const PLAYGROUNDS = [
  { id: 'json-formatter', label: 'JSON Playground' },
  { id: 'regex-tester', label: 'Regex Playground' },
  { id: 'text-diff', label: 'Text Playground' },
  { id: 'base64-encoder', label: 'Encoding Playground' },
  { id: 'timestamp-converter', label: 'Timestamp Playground' },
];

export function PlaygroundPage() {
  const [activeId, setActiveId] = useState(PLAYGROUNDS[0].id);
  const activeTool = getToolById(activeId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">Playground</h1>
        <p className="text-sm text-muted mt-0.5">
          Focused sandboxes for rapid JSON, Regex, Text, Encoding, and Timestamp experiments.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PLAYGROUNDS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActiveId(p.id)}
            className={`px-3.5 py-2 text-xs font-heading font-semibold border transition-colors ${
              activeId === p.id
                ? 'bg-accent text-[#10110F] border-black shadow-brutal-sm'
                : 'bg-surface border-line text-muted hover:text-ink hover:border-accent'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {activeTool && <ToolWorkspaceView tool={activeTool} compact />}
    </div>
  );
}
