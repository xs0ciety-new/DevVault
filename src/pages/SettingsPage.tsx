import { useRef } from 'react';
import { Download, Upload, RotateCcw, Trash2 } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { downloadFile, readFileAsText } from '../services/exportImport';

const ACCENT_PRESETS = [
  { label: 'Electric Lime', value: '#C6FF4D' },
  { label: 'Cyber Mint', value: '#4DFFC3' },
  { label: 'Signal Amber', value: '#FF9D4D' },
  { label: 'Ice Cyan', value: '#5CE1FF' },
  { label: 'Stark Chalk', value: '#F4F5EF' },
];

export function SettingsPage() {
  const { prefs, updatePrefs, resetPrefs, clearAllData, favorites, pushToast } = useAppStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    downloadFile(JSON.stringify({ prefs, favorites }, null, 2), 'devvault-settings.json');
    pushToast('Exported settings JSON');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const parsed = JSON.parse(text);
      if (parsed.prefs) updatePrefs(parsed.prefs);
      pushToast('Settings imported');
    } catch (err) {
      pushToast(`Import failed: ${(err as Error).message}`, 'error');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-2xl lg:text-3xl text-ink">Settings</h1>
        <p className="text-sm text-muted mt-0.5">
          Customize surface contrast, accent color, editor defaults, and local storage.
        </p>
      </div>

      {/* Appearance */}
      <section className="bg-surface border border-line p-5 space-y-4">
        <h2 className="font-heading font-bold text-base text-ink">Appearance</h2>

        <div className="space-y-2">
          <span className="text-xs text-muted block">Surface Theme</span>
          <div className="grid grid-cols-3 gap-2">
            {(['dark', 'dim', 'contrast'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => updatePrefs({ theme: t })}
                className={`py-2 text-xs font-heading font-semibold capitalize border transition-colors ${
                  prefs.theme === t
                    ? 'bg-accent text-[#10110F] border-black shadow-brutal-sm'
                    : 'bg-card border-line text-muted hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs text-muted block">Accent Color</span>
          <div className="flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => updatePrefs({ accent: a.value })}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs border transition-colors ${
                  prefs.accent === a.value
                    ? 'border-accent bg-card text-ink'
                    : 'border-line bg-bg text-muted hover:text-ink'
                }`}
              >
                <span className="w-3.5 h-3.5 border border-black" style={{ backgroundColor: a.value }} />
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editor */}
      <section className="bg-surface border border-line p-5 space-y-4">
        <h2 className="font-heading font-bold text-base text-ink">Editor Preferences</h2>

        <label className="flex items-center justify-between text-sm">
          <span>Font size ({prefs.editorFontSize}px)</span>
          <input
            type="range"
            min={11}
            max={18}
            value={prefs.editorFontSize}
            onChange={(e) => updatePrefs({ editorFontSize: Number(e.target.value) })}
            className="w-40 accent-[#C6FF4D]"
          />
        </label>

        {[
          { key: 'wordWrap', label: 'Word wrap' },
          { key: 'lineNumbers', label: 'Show line numbers' },
          { key: 'autoRun', label: 'Auto-run tools while typing' },
          { key: 'autoSaveHistory', label: 'Save explicit runs to History (IndexedDB)' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center justify-between text-sm cursor-pointer">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={Boolean(prefs[key as keyof typeof prefs])}
              onChange={(e) => updatePrefs({ [key]: e.target.checked })}
              className="w-4 h-4 accent-[#C6FF4D]"
            />
          </label>
        ))}
      </section>

      {/* Data Management */}
      <section className="bg-surface border border-line p-5 space-y-3">
        <h2 className="font-heading font-bold text-base text-ink">Local Data</h2>
        <p className="text-xs text-muted">
          All preferences, favorites, snippets, and history remain exclusively on this device.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface">
            <Upload className="w-3.5 h-3.5" /> Import Settings
          </button>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface">
            <Download className="w-3.5 h-3.5" /> Export Settings
          </button>
          <button
            type="button"
            onClick={() => {
              resetPrefs();
              pushToast('Preferences reset to defaults', 'info');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs dv-btn-surface"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Preferences
          </button>
          <button
            type="button"
            onClick={clearAllData}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs bg-[#2a1515] border border-danger text-danger hover:bg-danger hover:text-white transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Local Data
          </button>
        </div>
      </section>
    </div>
  );
}
