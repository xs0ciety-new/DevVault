import Papa from 'papaparse';
import { diffLines } from 'diff';
import type { ToolDefinition } from '../../types';

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value !== null && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  return Object.keys(obj).reduce<Record<string, unknown>>((acc, key) => {
    const pre = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      Object.assign(acc, flattenObject(val as Record<string, unknown>, pre));
    } else {
      acc[pre] = Array.isArray(val) ? JSON.stringify(val) : val;
    }
    return acc;
  }, {});
}

function getJsonStats(value: unknown): { keys: number; depth: number; nodes: number } {
  let keys = 0;
  let nodes = 0;
  const walk = (v: unknown, d: number): number => {
    nodes++;
    if (Array.isArray(v)) {
      return v.reduce((max, item) => Math.max(max, walk(item, d + 1)), d);
    }
    if (v !== null && typeof v === 'object') {
      const entries = Object.entries(v as Record<string, unknown>);
      keys += entries.length;
      return entries.reduce((max, [, val]) => Math.max(max, walk(val, d + 1)), d);
    }
    return d;
  };
  const depth = walk(value, 0);
  return { keys, depth, nodes };
}

const SAMPLE_JSON = JSON.stringify(
  {
    project: 'DevVault',
    version: '1.0.0',
    offlineReady: true,
    tags: ['developer', 'toolkit', 'local-first'],
    stats: { tools: 58, categories: 7, serverCalls: 0 },
  },
  null,
  2
);

export const jsonTools: ToolDefinition[] = [
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    category: 'json',
    description: 'Pretty-print JSON with configurable indentation and optional alphabetical key sorting.',
    keywords: ['json', 'format', 'beautify', 'pretty', 'indent'],
    language: 'json',
    sampleInput: '{"project":"DevVault","version":"1.0.0","features":["format","validate","diff"],"offline":true}',
    options: [
      {
        key: 'indent',
        label: 'Indent',
        type: 'select',
        defaultValue: '2',
        choices: [
          { label: '2 spaces', value: '2' },
          { label: '4 spaces', value: '4' },
          { label: 'Tab', value: 'tab' },
        ],
      },
      { key: 'sortKeys', label: 'Sort keys', type: 'toggle', defaultValue: false },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '', statusMessage: 'Enter JSON to format' };
      try {
        const parsed = JSON.parse(input);
        const target = options.sortKeys ? sortObjectKeys(parsed) : parsed;
        const space = options.indent === 'tab' ? '\t' : Number(options.indent) || 2;
        const output = JSON.stringify(target, null, space);
        const stats = getJsonStats(parsed);
        return {
          output,
          statusMessage: `Valid JSON · ${stats.keys} keys · depth ${stats.depth}`,
          meta: { Bytes: new Blob([output]).size, Keys: stats.keys, Depth: stats.depth },
        };
      } catch (e) {
        return { output: '', error: `Invalid JSON: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'json-minifier',
    name: 'JSON Minifier',
    category: 'json',
    description: 'Strip all insignificant whitespace from JSON payloads and report byte savings.',
    keywords: ['json', 'minify', 'compact', 'compress', 'strip'],
    language: 'json',
    sampleInput: SAMPLE_JSON,
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      try {
        const parsed = JSON.parse(input);
        const output = JSON.stringify(parsed);
        const before = new Blob([input]).size;
        const after = new Blob([output]).size;
        const saved = before > 0 ? Math.round(((before - after) / before) * 100) : 0;
        return {
          output,
          statusMessage: `Minified from ${before}B to ${after}B (${saved}% saved)`,
          meta: { Before: `${before} B`, After: `${after} B`, Saved: `${saved}%` },
        };
      } catch (e) {
        return { output: '', error: `Invalid JSON: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'json-validator',
    name: 'JSON Validator',
    category: 'json',
    description: 'Validate JSON syntax strictly and inspect structural statistics or exact parse errors.',
    keywords: ['json', 'validate', 'lint', 'syntax', 'check'],
    language: 'json',
    sampleInput: SAMPLE_JSON,
    execute: (input) => {
      if (!input.trim()) return { output: '', statusMessage: 'Paste JSON to validate' };
      try {
        const parsed = JSON.parse(input);
        const stats = getJsonStats(parsed);
        const rootType = Array.isArray(parsed) ? `Array (${parsed.length} items)` : typeof parsed;
        return {
          output: JSON.stringify(
            {
              valid: true,
              rootType,
              keys: stats.keys,
              nodes: stats.nodes,
              maxDepth: stats.depth,
              byteSize: new Blob([input]).size,
            },
            null,
            2
          ),
          statusMessage: `Valid JSON (${rootType})`,
        };
      } catch (e) {
        const msg = (e as Error).message;
        return {
          output: JSON.stringify({ valid: false, error: msg }, null, 2),
          error: `Syntax error: ${msg}`,
        };
      }
    },
  },
  {
    id: 'json-to-csv',
    name: 'JSON to CSV',
    category: 'json',
    description: 'Convert an array of JSON objects into RFC-4180 CSV with optional nested object flattening.',
    keywords: ['json', 'csv', 'export', 'convert', 'table'],
    language: 'json',
    sampleInput: JSON.stringify(
      [
        { id: 1, name: 'Alya Pratama', role: 'Frontend', meta: { active: true } },
        { id: 2, name: 'Budi Santoso', role: 'Backend', meta: { active: true } },
        { id: 3, name: 'Citra Dewi', role: 'Design', meta: { active: false } },
      ],
      null,
      2
    ),
    options: [
      { key: 'flatten', label: 'Flatten nested objects', type: 'toggle', defaultValue: true },
      { key: 'header', label: 'Include header row', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      try {
        const parsed = JSON.parse(input);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const rows = options.flatten
          ? arr.map((item) =>
              item && typeof item === 'object' ? flattenObject(item as Record<string, unknown>) : { value: item }
            )
          : arr;
        const output = Papa.unparse(rows, { header: Boolean(options.header) });
        return {
          output,
          statusMessage: `Converted ${rows.length} row(s) to CSV`,
        };
      } catch (e) {
        return { output: '', error: `Conversion failed: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'csv-to-json',
    name: 'CSV to JSON',
    category: 'json',
    description: 'Parse CSV text into formatted JSON arrays with automatic type inference.',
    keywords: ['csv', 'json', 'parse', 'convert', 'spreadsheet'],
    language: 'csv',
    sampleInput: `id,name,role,active\n1,Alya Pratama,Frontend,true\n2,Budi Santoso,Backend,true\n3,Citra Dewi,Design,false`,
    options: [
      { key: 'header', label: 'First row is header', type: 'toggle', defaultValue: true },
      { key: 'dynamicTyping', label: 'Parse numbers/booleans', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const result = Papa.parse(input.trim(), {
        header: Boolean(options.header),
        dynamicTyping: Boolean(options.dynamicTyping),
        skipEmptyLines: true,
      });
      if (result.errors.length > 0) {
        return {
          output: JSON.stringify(result.data, null, 2),
          error: `CSV warning: ${result.errors[0].message}`,
        };
      }
      return {
        output: JSON.stringify(result.data, null, 2),
        statusMessage: `Parsed ${result.data.length} record(s)`,
      };
    },
  },
  {
    id: 'json-diff',
    name: 'JSON Diff',
    category: 'json',
    description: 'Normalize and compare two JSON documents line by line to spot added or removed fields.',
    keywords: ['json', 'diff', 'compare', 'delta', 'changes'],
    language: 'json',
    customView: 'diff-view',
    inputLabel: 'Original JSON',
    secondaryInputLabel: 'Modified JSON',
    sampleInput: `{\n  "name": "devvault",\n  "version": "1.0.0",\n  "offline": true,\n  "tools": 45\n}`,
    secondarySample: `{\n  "name": "devvault",\n  "version": "1.1.0",\n  "offline": true,\n  "tools": 58,\n  "pwa": true\n}`,
    execute: (input, _options, secondaryInput = '') => {
      if (!input.trim() && !secondaryInput.trim()) return { output: '' };
      try {
        const left = JSON.stringify(sortObjectKeys(JSON.parse(input || '{}')), null, 2);
        const right = JSON.stringify(sortObjectKeys(JSON.parse(secondaryInput || '{}')), null, 2);
        const parts = diffLines(left, right);
        const added = parts.filter((p) => p.added).reduce((s, p) => s + (p.count || 0), 0);
        const removed = parts.filter((p) => p.removed).reduce((s, p) => s + (p.count || 0), 0);
        const text = parts
          .map((p) =>
            p.value
              .replace(/\n$/, '')
              .split('\n')
              .map((line) => `${p.added ? '+ ' : p.removed ? '- ' : '  '}${line}`)
              .join('\n')
          )
          .join('\n');
        return {
          output: text,
          statusMessage: `+${added} added · -${removed} removed`,
        };
      } catch (e) {
        return { output: '', error: `Invalid JSON: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'json-tree-viewer',
    name: 'JSON Tree Viewer',
    category: 'json',
    description: 'Explore deeply nested JSON objects with collapsible branches and type indicators.',
    keywords: ['json', 'tree', 'viewer', 'inspect', 'explore', 'collapse'],
    language: 'json',
    customView: 'json-tree',
    sampleInput: SAMPLE_JSON,
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      try {
        const parsed = JSON.parse(input);
        const stats = getJsonStats(parsed);
        return {
          output: JSON.stringify(parsed, null, 2),
          statusMessage: `${stats.nodes} nodes · ${stats.keys} keys · depth ${stats.depth}`,
        };
      } catch (e) {
        return { output: '', error: `Invalid JSON: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'json-escape',
    name: 'JSON Escape',
    category: 'json',
    description: 'Escape raw text into a JSON-safe string literal or unescape an escaped JSON string.',
    keywords: ['json', 'escape', 'unescape', 'string', 'quotes'],
    language: 'text',
    sampleInput: `Line 1: "Hello DevVault"\nLine 2: C:\\Users\\dev\\project`,
    options: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        defaultValue: 'escape',
        choices: [
          { label: 'Escape', value: 'escape' },
          { label: 'Unescape', value: 'unescape' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input) return { output: '' };
      try {
        if (options.mode === 'unescape') {
          const normalized = input.trim();
          const wrapped =
            normalized.startsWith('"') && normalized.endsWith('"')
              ? normalized
              : `"${normalized}"`;
          return { output: String(JSON.parse(wrapped)), statusMessage: 'Unescaped string' };
        }
        return { output: JSON.stringify(input), statusMessage: 'Escaped as JSON string literal' };
      } catch (e) {
        return { output: '', error: `Failed to unescape: ${(e as Error).message}` };
      }
    },
  },
];
