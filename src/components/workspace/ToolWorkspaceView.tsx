import { useCallback, useEffect, useState } from 'react';
import {
  Play,
  Copy,
  Trash2,
  RotateCcw,
  Sparkles,
  Star,
  CheckCircle2,
  AlertCircle,
  BookmarkPlus,
} from 'lucide-react';
import type { ToolDefinition } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { addHistoryEntry, upsertSnippet } from '../../services/db';
import { copyToClipboard } from '../../services/exportImport';
import { CodeEditor } from '../editor/CodeEditor';
import { CategoryIcon } from '../ui/Icons';
import {
  ColorSwatchView,
  CronPresetsView,
  CssGradientView,
  CsvTableView,
  DiffView,
  FaviconGenView,
  HtmlPreviewView,
  JsonTreeView,
  JwtInspectorView,
  MarkdownPreviewView,
  OpenGraphView,
  PasswordStrengthView,
  QrCodeView,
} from './CustomToolViews';

function getDefaultOptions(tool: ToolDefinition): Record<string, string | boolean | number> {
  const map: Record<string, string | boolean | number> = {};
  for (const opt of tool.options || []) map[opt.key] = opt.defaultValue;
  return map;
}

export function ToolWorkspaceView({
  tool,
  compact = false,
}: {
  tool: ToolDefinition;
  compact?: boolean;
}) {
  const {
    prefs,
    favorites,
    toggleFavorite,
    recordRecent,
    openTab,
    tabDrafts,
    saveTabDraft,
    pushToast,
  } = useAppStore();

  const existingDraft = tabDrafts[tool.id];

  const [input, setInput] = useState<string>(existingDraft?.input ?? tool.sampleInput);
  const [secondaryInput, setSecondaryInput] = useState<string>(
    existingDraft?.secondaryInput ?? tool.secondarySample ?? ''
  );
  const [output, setOutput] = useState<string>(existingDraft?.output ?? '');
  const [options, setOptions] = useState<Record<string, string | boolean | number>>(
    existingDraft?.options ?? getDefaultOptions(tool)
  );
  const [error, setError] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [durationMs, setDurationMs] = useState<number>(0);
  const [mobilePane, setMobilePane] = useState<'input' | 'output'>('input');

  const isFav = favorites.includes(tool.id);

  // Sync draft when tool switches
  useEffect(() => {
    const draft = useAppStore.getState().tabDrafts[tool.id];
    setInput(draft?.input ?? tool.sampleInput);
    setSecondaryInput(draft?.secondaryInput ?? tool.secondarySample ?? '');
    setOutput(draft?.output ?? '');
    setOptions(draft?.options ?? getDefaultOptions(tool));
    setError('');
    setStatusMessage('');
    if (!compact) {
      recordRecent(tool.id);
      openTab(tool.id);
    }
  }, [tool.id, compact, recordRecent, openTab, tool.sampleInput, tool.secondarySample]);

  const runTool = useCallback(
    async (
      curInput: string,
      curOpts: Record<string, string | boolean | number>,
      curSecondary: string,
      logHistory = false
    ) => {
      if (curInput.length > prefs.maxInputChars) {
        setError(`Input exceeds configured limit of ${prefs.maxInputChars.toLocaleString()} characters.`);
        return;
      }
      const start = performance.now();
      try {
        const res = await tool.execute(curInput, curOpts, curSecondary);
        setDurationMs(Math.max(1, Math.round(performance.now() - start)));
        setOutput(res.output);
        setError(res.error || '');
        setStatusMessage(res.statusMessage || '');
        saveTabDraft(tool.id, {
          toolId: tool.id,
          input: curInput,
          secondaryInput: curSecondary,
          output: res.output,
          options: curOpts,
        });
        if (logHistory && prefs.autoSaveHistory && !res.error && curInput.trim()) {
          addHistoryEntry({
            toolId: tool.id,
            toolName: tool.name,
            inputPreview: curInput.slice(0, 80),
            outputPreview: res.output.slice(0, 80),
            input: curInput.slice(0, 4000),
            output: res.output.slice(0, 4000),
          });
        }
      } catch (e) {
        setError((e as Error).message || 'Unexpected error executing tool.');
      }
    },
    [tool, prefs.maxInputChars, prefs.autoSaveHistory, saveTabDraft]
  );

  // Auto-run debounced
  useEffect(() => {
    if (!prefs.autoRun && tool.autoRun !== true) return;
    const timer = setTimeout(() => {
      runTool(input, options, secondaryInput, false);
    }, 150);
    return () => clearTimeout(timer);
  }, [input, options, secondaryInput, prefs.autoRun, tool.autoRun, runTool]);

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    pushToast(ok ? 'Output copied to clipboard' : 'Clipboard copy failed', ok ? 'success' : 'error');
  };

  const handleSaveSnippet = async () => {
    if (!output && !input) return;
    await upsertSnippet({
      id: `snip-${Date.now()}`,
      title: `${tool.name} Snippet`,
      language: tool.language || 'text',
      category: tool.category,
      toolId: tool.id,
      content: output || input,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    pushToast('Saved to Snippets');
  };

  const handleClear = () => {
    setInput('');
    setSecondaryInput('');
    setOutput('');
    setError('');
    setStatusMessage('');
  };

  const handleReset = () => {
    const defOpts = getDefaultOptions(tool);
    setInput(tool.sampleInput);
    setSecondaryInput(tool.secondarySample || '');
    setOptions(defOpts);
    runTool(tool.sampleInput, defOpts, tool.secondarySample || '', false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-line p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-bg border border-line text-accent shrink-0">
            <CategoryIcon category={tool.category} className="w-5 h-5" />
          </div>
          <div>
            <h1 className={`${compact ? 'text-lg' : 'text-xl lg:text-2xl'} font-heading font-bold text-ink leading-tight`}>
              {tool.name}
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-0.5">{tool.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors ${
              isFav
                ? 'bg-accent/15 border-accent text-accent'
                : 'bg-card border-line text-muted hover:text-ink'
            }`}
            aria-label="Toggle favorite"
          >
            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-accent' : ''}`} />
            <span>{isFav ? 'Saved' : 'Favorite'}</span>
          </button>
          <button
            type="button"
            onClick={handleSaveSnippet}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs dv-btn-surface"
            title="Save output as snippet"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Snippet</span>
          </button>
        </div>
      </div>

      {/* Action Toolbar & Options */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-line p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runTool(input, options, secondaryInput, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-heading font-bold dv-btn-accent"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs dv-btn-surface disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
          <button
            type="button"
            onClick={() => {
              setInput(tool.sampleInput);
              if (tool.secondarySample) setSecondaryInput(tool.secondarySample);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs dv-btn-surface"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Sample
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs dv-btn-surface"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs dv-btn-surface"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Dynamic Tool Options */}
        {tool.options && tool.options.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {tool.options.map((opt) => (
              <label key={opt.key} className="inline-flex items-center gap-1.5 text-muted">
                <span>{opt.label}</span>
                {opt.type === 'select' && (
                  <select
                    value={String(options[opt.key] ?? opt.defaultValue)}
                    onChange={(e) => setOptions((o) => ({ ...o, [opt.key]: e.target.value }))}
                    className="bg-surface border border-line text-ink px-2 py-1 text-xs focus:border-accent focus:outline-none"
                  >
                    {opt.choices?.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )}
                {opt.type === 'toggle' && (
                  <input
                    type="checkbox"
                    checked={Boolean(options[opt.key])}
                    onChange={(e) => setOptions((o) => ({ ...o, [opt.key]: e.target.checked }))}
                    className="accent-[#C6FF4D] w-4 h-4 cursor-pointer"
                  />
                )}
                {opt.type === 'number' && (
                  <input
                    type="number"
                    min={opt.min}
                    max={opt.max}
                    value={Number(options[opt.key] ?? opt.defaultValue)}
                    onChange={(e) => setOptions((o) => ({ ...o, [opt.key]: Number(e.target.value) }))}
                    className="w-16 bg-surface border border-line text-ink px-2 py-1 text-xs focus:border-accent focus:outline-none"
                  />
                )}
                {opt.type === 'text' && (
                  <input
                    type="text"
                    value={String(options[opt.key] ?? opt.defaultValue)}
                    onChange={(e) => setOptions((o) => ({ ...o, [opt.key]: e.target.value }))}
                    className="w-40 bg-surface border border-line text-ink px-2 py-1 text-xs focus:border-accent focus:outline-none"
                  />
                )}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Special Top Helpers */}
      {tool.customView === 'cron-helper' && <CronPresetsView onSelect={setInput} />}
      {tool.customView === 'css-gradient' && <CssGradientView onChange={setInput} />}
      {tool.customView === 'color-converter' && <ColorSwatchView input={input} />}
      {tool.customView === 'password-strength' && <PasswordStrengthView input={input} />}

      {/* Mobile Input/Output Tab Switcher */}
      <div className="grid grid-cols-2 lg:hidden border border-line bg-surface">
        <button
          type="button"
          onClick={() => setMobilePane('input')}
          className={`py-2 text-xs font-heading font-semibold ${
            mobilePane === 'input' ? 'bg-accent text-[#10110F]' : 'text-muted'
          }`}
        >
          Input
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('output')}
          className={`py-2 text-xs font-heading font-semibold ${
            mobilePane === 'output' ? 'bg-accent text-[#10110F]' : 'text-muted'
          }`}
        >
          Output
        </button>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`space-y-3 ${mobilePane === 'output' ? 'hidden lg:block' : 'block'}`}>
          <CodeEditor
            label={tool.inputLabel || 'Input'}
            value={input}
            onChange={setInput}
            placeholder={tool.inputPlaceholder}
            onExecuteShortcut={() => runTool(input, options, secondaryInput, true)}
            minHeight={compact ? '220px' : '300px'}
            invalid={Boolean(error)}
            rightSlot={<span className="font-mono text-[11px] text-muted">{input.length} chars</span>}
          />
          {tool.secondaryInputLabel && (
            <CodeEditor
              label={tool.secondaryInputLabel}
              value={secondaryInput}
              onChange={setSecondaryInput}
              placeholder={tool.secondaryInputPlaceholder}
              onExecuteShortcut={() => runTool(input, options, secondaryInput, true)}
              minHeight="140px"
            />
          )}
        </div>

        <div className={`space-y-3 ${mobilePane === 'input' ? 'hidden lg:block' : 'block'}`}>
          {tool.customView === 'json-tree' && <JsonTreeView input={input} />}
          {tool.customView === 'diff-view' && <DiffView output={output} />}
          {tool.customView === 'markdown-preview' && <MarkdownPreviewView input={input} />}
          {tool.customView === 'html-preview' && <HtmlPreviewView input={input} />}
          {tool.customView === 'qr-code' && <QrCodeView input={input} />}
          {tool.customView === 'favicon-gen' && <FaviconGenView input={input} />}
          {tool.customView === 'open-graph' && <OpenGraphView input={input} />}
          {tool.customView === 'csv-viewer' && <CsvTableView input={input} />}

          {tool.customView !== 'json-tree' &&
            tool.customView !== 'diff-view' &&
            tool.customView !== 'markdown-preview' &&
            tool.customView !== 'html-preview' &&
            tool.customView !== 'qr-code' &&
            tool.customView !== 'favicon-gen' &&
            tool.customView !== 'open-graph' &&
            tool.customView !== 'csv-viewer' && (
              <CodeEditor
                label={tool.outputLabel || 'Output'}
                value={output}
                readOnly
                placeholder="Result appears here..."
                minHeight={compact ? '220px' : '300px'}
                rightSlot={
                  <span className="font-mono text-[11px] text-muted">{output.length} chars</span>
                }
              />
            )}

          {tool.customView === 'jwt-inspector' && <JwtInspectorView input={input} />}
        </div>
      </div>

      {/* Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface border border-line text-xs">
        <div className="flex items-center gap-2">
          {error ? (
            <>
              <AlertCircle className="w-4 h-4 text-danger shrink-0" />
              <span className="text-danger font-mono">{error}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
              <span className="text-ink">{statusMessage || 'Ready'}</span>
            </>
          )}
        </div>
        <span className="font-mono text-muted">Processed locally in {durationMs}ms · Ctrl+Enter to run</span>
      </div>
    </div>
  );
}
