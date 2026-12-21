import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import QRCode from 'qrcode';
import { ChevronRight, ChevronDown, Download, ShieldCheck, ShieldAlert } from 'lucide-react';
import { escapeAttr, renderMarkdownToSafeHtml, safeUrl } from '../../services/sanitize';
import { decodeJwtParts } from '../../tools/encoder';
import { estimatePasswordStrength } from '../../tools/security';
import { explainCron } from '../../tools/developer';
import { downloadFile } from '../../services/exportImport';

// 1. JSON Tree Viewer
function JsonTreeNode({ name, value, depth = 0 }: { name?: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = value !== null && typeof value === 'object';

  if (!isObj) {
    const color =
      typeof value === 'string'
        ? 'text-accent'
        : typeof value === 'number'
        ? 'text-[#5CE1FF]'
        : typeof value === 'boolean'
        ? 'text-warn'
        : 'text-muted';
    return (
      <div className="flex items-start gap-1.5 font-mono text-xs leading-6 pl-4">
        {name !== undefined && <span className="text-ink shrink-0">&quot;{name}&quot;:</span>}
        <span className={`${color} break-all`}>
          {typeof value === 'string' ? `"${value}"` : String(value)}
        </span>
      </div>
    );
  }

  const isArr = Array.isArray(value);
  const entries = isArr
    ? (value as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="font-mono text-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 py-0.5 hover:text-accent text-ink"
      >
        {open ? <ChevronDown className="w-3.5 h-3.5 text-muted" /> : <ChevronRight className="w-3.5 h-3.5 text-muted" />}
        {name !== undefined && <span className="font-medium">&quot;{name}&quot;:</span>}
        <span className="text-muted">
          {isArr ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {open && (
        <div className="pl-4 border-l border-line/60 ml-1.5">
          {entries.map(([k, v]) => (
            <JsonTreeNode key={k} name={isArr ? undefined : k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function JsonTreeView({ input }: { input: string }) {
  const parsed = useMemo(() => {
    try {
      return { data: JSON.parse(input), error: '' };
    } catch (e) {
      return { data: null, error: (e as Error).message };
    }
  }, [input]);

  if (!input.trim()) return <p className="text-xs text-muted p-4">Paste JSON to inspect the tree.</p>;
  if (parsed.error) return <p className="text-xs text-danger p-4 font-mono">Parse error: {parsed.error}</p>;

  return (
    <div className="p-4 bg-[#0d0e0c] border border-line max-h-[380px] overflow-auto">
      <JsonTreeNode value={parsed.data} />
    </div>
  );
}

// 2. Diff Viewer
export function DiffView({ output }: { output: string }) {
  if (!output) return <p className="text-xs text-muted p-4">Run diff to compare changes.</p>;
  const lines = output.split('\n');
  return (
    <div className="bg-[#0d0e0c] border border-line max-h-[380px] overflow-auto font-mono text-xs">
      {lines.map((line, i) => {
        const added = line.startsWith('+ ');
        const removed = line.startsWith('- ');
        return (
          <div
            key={i}
            className={`px-3 py-0.5 whitespace-pre-wrap break-all ${
              added
                ? 'bg-accent/15 text-accent'
                : removed
                ? 'bg-danger/15 text-[#ff8b8b]'
                : 'text-muted'
            }`}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
}

// 3. Markdown Preview (DOMPurify sanitized)
export function MarkdownPreviewView({ input }: { input: string }) {
  const safeHtml = useMemo(() => renderMarkdownToSafeHtml(input), [input]);
  return (
    <div
      className="p-5 bg-[#121310] border border-line max-h-[400px] overflow-auto text-sm text-ink leading-relaxed [&_h1]:font-heading [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-accent [&_h1]:mb-3 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_p]:mb-2 [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_pre]:bg-[#0a0b09] [&_pre]:border [&_pre]:border-line [&_pre]:p-3 [&_pre]:overflow-x-auto [&_pre]:font-mono [&_pre]:text-xs [&_code.dv-md-inline]:bg-card [&_code.dv-md-inline]:px-1.5 [&_code.dv-md-inline]:py-0.5 [&_code.dv-md-inline]:font-mono [&_code.dv-md-inline]:text-accent [&_hr]:border-line [&_hr]:my-4"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

// 4. Sandboxed HTML Preview (scripts disabled)
export function HtmlPreviewView({ input }: { input: string }) {
  const [viewport, setViewport] = useState<'full' | 'mobile'>('full');
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted">Sandbox mode: scripts, forms, and popups disabled.</span>
        <div className="flex gap-1.5">
          {(['full', 'mobile'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setViewport(v)}
              className={`px-2 py-1 border text-xs ${
                viewport === v ? 'bg-accent text-[#10110F] border-black font-semibold' : 'bg-card border-line text-muted'
              }`}
            >
              {v === 'full' ? 'Desktop' : '375px'}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-center bg-[#0a0b09] border border-line p-2 overflow-auto">
        <iframe
          title="Sandboxed HTML Preview"
          sandbox=""
          srcDoc={input}
          className={`bg-white h-[320px] border border-line transition-all ${
            viewport === 'mobile' ? 'w-[375px]' : 'w-full'
          }`}
        />
      </div>
    </div>
  );
}

// 5. CSS Gradient Generator
export function CssGradientView({ onChange }: { onChange: (css: string) => void }) {
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [colorA, setColorA] = useState('#C6FF4D');
  const [colorB, setColorB] = useState('#20231D');

  const gradient =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${colorA} 0%, ${colorB} 100%)`
      : `radial-gradient(circle, ${colorA} 0%, ${colorB} 100%)`;

  useEffect(() => {
    onChange(gradient);
  }, [gradient, onChange]);

  return (
    <div className="space-y-4">
      <div className="h-44 w-full border border-line shadow-brutal-sm" style={{ background: gradient }} />
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-muted block">Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'linear' | 'radial')}
            className="w-full bg-card border border-line px-2 py-2 text-ink"
          >
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-muted block">Angle ({angle}°)</span>
          <input
            type="range"
            min={0}
            max={360}
            value={angle}
            disabled={type === 'radial'}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-full accent-[#C6FF4D] mt-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-muted block">Start color</span>
          <input
            type="color"
            value={colorA}
            onChange={(e) => setColorA(e.target.value)}
            className="w-full h-9 bg-card border border-line cursor-pointer"
          />
        </label>
        <label className="space-y-1">
          <span className="text-muted block">End color</span>
          <input
            type="color"
            value={colorB}
            onChange={(e) => setColorB(e.target.value)}
            className="w-full h-9 bg-card border border-line cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}

// 6. QR Code Generator
export function QrCodeView({ input }: { input: string }) {
  const [dataUrl, setDataUrl] = useState('');
  const [fg, setFg] = useState('#10110F');
  const [bg, setBg] = useState('#C6FF4D');

  useEffect(() => {
    if (!input.trim()) {
      setDataUrl('');
      return;
    }
    QRCode.toDataURL(input, { width: 260, margin: 2, color: { dark: fg, light: bg } })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [input, fg, bg]);

  return (
    <div className="flex flex-col items-center gap-4 p-5 bg-[#0d0e0c] border border-line">
      {dataUrl ? (
        <img src={dataUrl} alt="Generated QR code" className="w-56 h-56 border border-line shadow-brutal-sm" />
      ) : (
        <div className="w-56 h-56 flex items-center justify-center border border-dashed border-line text-xs text-muted">
          Enter text or URL
        </div>
      )}
      <div className="flex items-center gap-4 text-xs">
        <label className="flex items-center gap-2">
          <span className="text-muted">Foreground</span>
          <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-8 h-7 border border-line bg-card" />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted">Background</span>
          <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-8 h-7 border border-line bg-card" />
        </label>
        {dataUrl && (
          <a href={dataUrl} download="devvault-qr.png" className="flex items-center gap-1.5 px-3 py-1.5 dv-btn-accent text-xs font-semibold">
            <Download className="w-3.5 h-3.5" /> PNG
          </a>
        )}
      </div>
    </div>
  );
}

// 7. Favicon Generator
export function FaviconGenView({ input }: { input: string }) {
  const [bg, setBg] = useState('#10110F');
  const [fg, setFg] = useState('#C6FF4D');
  const [radius, setRadius] = useState(14);
  const label = (input.trim() || 'DV').slice(0, 2).toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="${radius}" fill="${bg}"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="28" fill="${fg}">${escapeAttr(label)}</text></svg>`;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-[#0d0e0c] border border-line">
      <div className="w-28 h-28 flex items-center justify-center border border-line bg-surface shrink-0">
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
          alt="Favicon preview"
          className="w-20 h-20"
        />
      </div>
      <div className="flex-1 space-y-3 text-xs w-full">
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-muted block">Background</span>
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-full h-9 border border-line bg-card" />
          </label>
          <label className="space-y-1">
            <span className="text-muted block">Text color</span>
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-full h-9 border border-line bg-card" />
          </label>
        </div>
        <label className="block space-y-1">
          <span className="text-muted">Corner radius ({radius}px)</span>
          <input type="range" min={0} max={32} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#C6FF4D]" />
        </label>
        <button
          type="button"
          onClick={() => downloadFile(svg, 'favicon.svg', 'image/svg+xml')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 dv-btn-accent text-xs font-semibold"
        >
          <Download className="w-3.5 h-3.5" /> Download SVG
        </button>
      </div>
    </div>
  );
}

// 8. Open Graph Preview
export function OpenGraphView({ input }: { input: string }) {
  const fields = useMemo(() => {
    const map: Record<string, string> = {};
    for (const line of input.split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0) map[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    }
    return map;
  }, [input]);

  const urlText = safeUrl(fields.url || '') || 'https://devvault.app';
  return (
    <div className="p-4 bg-[#0d0e0c] border border-line">
      <div className="max-w-md mx-auto bg-card border border-line overflow-hidden shadow-brutal">
        <div className="h-32 bg-surface flex items-center justify-center border-b border-line">
          <span className="font-heading font-bold text-2xl text-accent">{fields.sitename || 'DevVault'}</span>
        </div>
        <div className="p-4 space-y-1">
          <div className="text-[11px] font-mono text-muted truncate">{urlText}</div>
          <div className="font-heading font-bold text-base text-ink leading-snug">
            {fields.title || 'Page Title'}
          </div>
          <div className="text-xs text-muted line-clamp-2">
            {fields.description || 'Social card preview description appears here.'}
          </div>
        </div>
      </div>
    </div>
  );
}

// 9. Color Converter Visual Swatch
export function ColorSwatchView({ input }: { input: string }) {
  const valid = /^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(input.trim());
  const color = valid ? (input.trim().startsWith('#') ? input.trim() : `#${input.trim()}`) : '#20231D';
  return (
    <div className="flex items-center gap-4 p-4 bg-[#0d0e0c] border border-line">
      <div className="w-16 h-16 border border-line shadow-brutal-sm shrink-0" style={{ backgroundColor: color }} />
      <div className="text-xs space-y-1">
        <div className="font-mono text-sm text-ink">{color.toUpperCase()}</div>
        <div className="flex gap-2">
          <span className="px-2 py-0.5 border border-line bg-[#10110F]" style={{ color }}>Text on Dark</span>
          <span className="px-2 py-0.5 border border-line text-[#10110F]" style={{ backgroundColor: color }}>Dark on Color</span>
        </div>
      </div>
    </div>
  );
}

// 10. Cron Presets
export function CronPresetsView({ onSelect }: { onSelect: (expr: string) => void }) {
  const presets = [
    { label: 'Every 5 min', expr: '*/5 * * * *' },
    { label: 'Hourly', expr: '0 * * * *' },
    { label: 'Daily 09:00', expr: '0 9 * * *' },
    { label: 'Weekdays 09:00–17:00', expr: '*/15 9-17 * * 1-5' },
    { label: 'Weekly (Mon)', expr: '0 0 * * 1' },
    { label: 'Monthly (1st)', expr: '0 0 1 * *' },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((p) => (
        <button
          key={p.expr}
          type="button"
          onClick={() => onSelect(p.expr)}
          className="px-2.5 py-1.5 bg-card border border-line text-xs text-ink hover:border-accent transition-colors"
        >
          <span>{p.label}</span>
          <span className="ml-1.5 font-mono text-accent">{p.expr}</span>
        </button>
      ))}
    </div>
  );
}

// 11. JWT Inspector View
export function JwtInspectorView({ input }: { input: string }) {
  const decoded = useMemo(() => {
    try {
      return { data: decodeJwtParts(input), error: '' };
    } catch (e) {
      return { data: null, error: (e as Error).message };
    }
  }, [input]);

  if (!input.trim() || decoded.error || !decoded.data) return null;
  const { header, payload } = decoded.data;
  const now = Math.floor(Date.now() / 1000);
  const expired = typeof payload.exp === 'number' && payload.exp < now;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
      <div className="p-3 bg-[#0d0e0c] border border-line">
        <div className="font-heading font-semibold text-accent mb-1.5">Header</div>
        <pre className="font-mono text-ink overflow-x-auto">{JSON.stringify(header, null, 2)}</pre>
      </div>
      <div className="p-3 bg-[#0d0e0c] border border-line">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-heading font-semibold text-accent">Payload</span>
          {typeof payload.exp === 'number' && (
            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 border text-[10px] font-semibold ${expired ? 'border-danger text-danger' : 'border-accent text-accent'}`}>
              {expired ? <ShieldAlert className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
              {expired ? 'Expired' : 'Active'}
            </span>
          )}
        </div>
        <pre className="font-mono text-ink overflow-x-auto">{JSON.stringify(payload, null, 2)}</pre>
      </div>
    </div>
  );
}

// 12. CSV Viewer Interactive Table
export function CsvTableView({ input }: { input: string }) {
  const [filter, setFilter] = useState('');
  const parsed = useMemo(() => {
    const res = Papa.parse<string[]>(input.trim(), { skipEmptyLines: true });
    const rows = res.data || [];
    return { headers: rows[0] || [], body: rows.slice(1) };
  }, [input]);

  const filteredBody = parsed.body.filter((row) =>
    !filter.trim() ? true : row.some((cell) => String(cell).toLowerCase().includes(filter.toLowerCase()))
  );

  if (parsed.headers.length === 0) return <p className="text-xs text-muted p-4">Paste CSV rows to view as a table.</p>;

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter rows..."
        className="w-full sm:w-64 px-3 py-1.5 bg-[#0d0e0c] border border-line text-xs text-ink focus:border-accent focus:outline-none"
      />
      <div className="overflow-x-auto border border-line bg-[#0d0e0c] max-h-[340px]">
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead className="bg-surface sticky top-0">
            <tr>
              {parsed.headers.map((h, i) => (
                <th key={i} className="px-3 py-2 border-b border-line text-accent font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredBody.map((row, r) => (
              <tr key={r} className="border-b border-line/40 hover:bg-card/60">
                {parsed.headers.map((_, c) => (
                  <td key={c} className="px-3 py-2 text-ink whitespace-nowrap">
                    {row[c] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 13. Password Strength Meter
export function PasswordStrengthView({ input }: { input: string }) {
  const stats = useMemo(() => estimatePasswordStrength(input), [input]);
  const barColors = ['bg-danger', 'bg-[#ff884d]', 'bg-warn', 'bg-[#99ff66]', 'bg-accent'];

  return (
    <div className="p-4 bg-[#0d0e0c] border border-line space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-heading font-semibold text-ink">{stats.label}</span>
        <span className="font-mono text-muted">{stats.entropy} bits · ~{stats.crackTime}</span>
      </div>
      <div className="grid grid-cols-5 gap-1.5 h-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-full ${i <= stats.score && input ? barColors[stats.score] : 'bg-card'}`} />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
        {stats.checks.map((c) => (
          <div key={c.label} className={c.pass ? 'text-accent' : 'text-muted'}>
            {c.pass ? '✓' : '○'} {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// Keep explainCron exported reference safe
export { explainCron };
