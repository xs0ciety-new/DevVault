import { useEffect, useRef, useState } from 'react';
import { Plus, Copy, Trash2, Download, Upload, Edit3, Check, X } from 'lucide-react';
import { listSnippets, removeSnippet, replaceAllSnippets, upsertSnippet } from '../services/db';
import { copyToClipboard, downloadFile, readFileAsText } from '../services/exportImport';
import { useAppStore } from '../stores/useAppStore';
import type { SnippetItem } from '../types';

export function SnippetsPage() {
  const [snippets, setSnippets] = useState<SnippetItem[]>([]);
  const [editing, setEditing] = useState<SnippetItem | null>(null);
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('json');
  const [category, setCategory] = useState('General');
  const [content, setContent] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const pushToast = useAppStore((s) => s.pushToast);

  const reload = async () => {
    setSnippets(await listSnippets());
  };

  useEffect(() => {
    reload();
  }, []);

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setLanguage('json');
    setCategory('General');
    setContent('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      pushToast('Title and content are required', 'error');
      return;
    }
    const now = Date.now();
    await upsertSnippet({
      id: editing?.id || `snip-${now}`,
      title: title.trim(),
      language,
      category: category.trim() || 'General',
      content,
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    });
    pushToast(editing ? 'Snippet updated' : 'Snippet created');
    resetForm();
    reload();
  };

  const startEdit = (s: SnippetItem) => {
    setEditing(s);
    setTitle(s.title);
    setLanguage(s.language);
    setCategory(s.category);
    setContent(s.content);
  };

  const handleExport = () => {
    downloadFile(JSON.stringify(snippets, null, 2), 'devvault-snippets.json');
    pushToast('Exported snippets JSON');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of snippets.');
      await replaceAllSnippets(parsed);
      await reload();
      pushToast(`Imported ${parsed.length} snippet(s)`);
    } catch (err) {
      pushToast(`Import failed: ${(err as Error).message}`, 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">Snippets</h1>
          <p className="text-sm text-muted mt-0.5">
            Stored locally in IndexedDB. Create, edit, export, and reuse code fragments offline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface">
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form onSubmit={handleSave} className="bg-surface border border-line p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-sm text-ink">
            {editing ? 'Edit Snippet' : 'New Snippet'}
          </h2>
          {editing && (
            <button type="button" onClick={resetForm} className="text-xs text-muted hover:text-ink inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Snippet title"
            className="bg-[#0d0e0c] border border-line px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-[#0d0e0c] border border-line px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="json">JSON</option>
            <option value="javascript">JavaScript</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="sql">SQL</option>
            <option value="text">Plain Text</option>
          </select>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. API, DevOps)"
            className="bg-[#0d0e0c] border border-line px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="Paste snippet content..."
          className="code-area w-full bg-[#0d0e0c] border border-line p-3 text-xs text-ink focus:border-accent focus:outline-none"
        />
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-heading font-bold dv-btn-accent">
          {editing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {editing ? 'Save Changes' : 'Save Snippet'}
        </button>
      </form>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {snippets.map((s) => (
          <div key={s.id} className="bg-card border border-line p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-sm text-ink">{s.title}</h3>
                <div className="text-[11px] font-mono text-muted mt-0.5">
                  {s.language} · {s.category}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    await copyToClipboard(s.content);
                    pushToast('Snippet copied');
                  }}
                  className="p-1.5 bg-surface border border-line text-muted hover:text-accent"
                  aria-label="Copy snippet"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(s)}
                  className="p-1.5 bg-surface border border-line text-muted hover:text-ink"
                  aria-label="Edit snippet"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removeSnippet(s.id);
                    pushToast('Snippet deleted', 'info');
                    reload();
                  }}
                  className="p-1.5 bg-surface border border-line text-muted hover:text-danger"
                  aria-label="Delete snippet"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <pre className="code-area bg-[#0d0e0c] border border-line p-3 text-xs text-ink overflow-x-auto max-h-40">
              {s.content}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
