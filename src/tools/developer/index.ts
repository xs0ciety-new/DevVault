import beautify from 'js-beautify';
import { formatDistanceToNow } from 'date-fns';
import { generateSecureRandomString, shaDigest } from '../../services/crypto';
import type { ToolDefinition } from '../../types';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function describeCronField(val: string, label: string): string {
  if (val === '*') return `every ${label}`;
  if (val.startsWith('*/')) return `every ${val.slice(2)} ${label}s`;
  return `${label} ${val}`;
}

export function explainCron(expr: string): string {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error('Expected 5 space-separated cron fields (minute hour day-of-month month day-of-week).');
  }
  const [min, hour, dom, mon, dow] = parts;
  return [
    `Minute       : ${describeCronField(min, 'minute')}`,
    `Hour         : ${describeCronField(hour, 'hour')}`,
    `Day of Month : ${describeCronField(dom, 'day')}`,
    `Month        : ${describeCronField(mon, 'month')}`,
    `Day of Week  : ${describeCronField(dow, 'weekday')}`,
    '',
    `Summary: Runs at ${describeCronField(min, 'minute')}, ${describeCronField(hour, 'hour')}, ${describeCronField(dom, 'day')}, ${describeCronField(mon, 'month')}, on ${describeCronField(dow, 'weekday')}.`,
  ].join('\n');
}

export const developerTools: ToolDefinition[] = [
  {
    id: 'uuid-generator',
    name: 'UUID Generator',
    category: 'developer',
    description: 'Generate cryptographically random UUID v4 identifiers in bulk using Web Crypto.',
    keywords: ['uuid', 'guid', 'v4', 'id', 'random'],
    inputLabel: 'Quantity (1–100)',
    sampleInput: '5',
    options: [
      { key: 'uppercase', label: 'Uppercase', type: 'toggle', defaultValue: false },
      { key: 'noHyphens', label: 'Remove hyphens', type: 'toggle', defaultValue: false },
    ],
    execute: (input, options) => {
      const count = Math.min(100, Math.max(1, parseInt(input, 10) || 1));
      const ids = Array.from({ length: count }, () => {
        let id: string = crypto.randomUUID();
        if (options.noHyphens) id = id.replace(/-/g, '');
        if (options.uppercase) id = id.toUpperCase();
        return id;
      });
      return { output: ids.join('\n'), statusMessage: `Generated ${count} UUID v4 value(s)` };
    },
  },
  {
    id: 'random-string-generator',
    name: 'Random String Generator',
    category: 'developer',
    description: 'Create secure random strings with CSPRNG entropy and customizable character sets.',
    keywords: ['random', 'string', 'password', 'csprng', 'generate'],
    inputLabel: 'Length (4–256)',
    sampleInput: '32',
    options: [
      { key: 'upper', label: 'Uppercase (A-Z)', type: 'toggle', defaultValue: true },
      { key: 'lower', label: 'Lowercase (a-z)', type: 'toggle', defaultValue: true },
      { key: 'digits', label: 'Digits (0-9)', type: 'toggle', defaultValue: true },
      { key: 'symbols', label: 'Symbols (!@#$)', type: 'toggle', defaultValue: false },
      { key: 'count', label: 'Count', type: 'number', defaultValue: 3, min: 1, max: 25 },
    ],
    execute: (input, options) => {
      const len = Math.min(256, Math.max(4, parseInt(input, 10) || 32));
      const count = Math.min(25, Math.max(1, Number(options.count) || 1));
      let charset = '';
      if (options.upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (options.lower) charset += 'abcdefghijklmnopqrstuvwxyz';
      if (options.digits) charset += '0123456789';
      if (options.symbols) charset += '!@#$%^&*()-_=+[]{}';
      if (!charset) return { output: '', error: 'Select at least one character set.' };
      const out = Array.from({ length: count }, () => generateSecureRandomString(len, charset));
      return { output: out.join('\n'), statusMessage: `Generated ${count} string(s) · ${len} chars` };
    },
  },
  {
    id: 'sha256-hash',
    name: 'SHA-256 Hash Generator',
    category: 'developer',
    description: 'Compute SHA-256 cryptographic digests locally via the browser Web Crypto API.',
    keywords: ['sha256', 'hash', 'digest', 'checksum', 'crypto'],
    sampleInput: 'DevVault — Tools. Build. Simplify.',
    options: [{ key: 'uppercase', label: 'Uppercase hex', type: 'toggle', defaultValue: false }],
    execute: async (input, options) => {
      if (!input) return { output: '' };
      const hash = await shaDigest('SHA-256', input);
      return {
        output: options.uppercase ? hash.toUpperCase() : hash,
        statusMessage: 'SHA-256 digest (256-bit)',
      };
    },
  },
  {
    id: 'sha512-hash',
    name: 'SHA-512 Hash Generator',
    category: 'developer',
    description: 'Compute SHA-512 cryptographic digests locally via the browser Web Crypto API.',
    keywords: ['sha512', 'hash', 'digest', 'checksum', 'crypto'],
    sampleInput: 'DevVault — Tools. Build. Simplify.',
    options: [{ key: 'uppercase', label: 'Uppercase hex', type: 'toggle', defaultValue: false }],
    execute: async (input, options) => {
      if (!input) return { output: '' };
      const hash = await shaDigest('SHA-512', input);
      return {
        output: options.uppercase ? hash.toUpperCase() : hash,
        statusMessage: 'SHA-512 digest (512-bit)',
      };
    },
  },
  {
    id: 'timestamp-converter',
    name: 'Timestamp Converter',
    category: 'developer',
    description: 'Convert Unix timestamps (seconds or ms) and ISO 8601 date strings in both directions.',
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'iso', 'utc'],
    sampleInput: String(Math.floor(Date.now() / 1000)),
    execute: (input) => {
      const raw = input.trim();
      if (!raw) return { output: '' };
      let date: Date;
      if (/^-?\d+$/.test(raw)) {
        const num = Number(raw);
        date = new Date(raw.length > 11 ? num : num * 1000);
      } else {
        date = new Date(raw);
      }
      if (isNaN(date.getTime())) {
        return { output: '', error: 'Unrecognized timestamp or date format.' };
      }
      const sec = Math.floor(date.getTime() / 1000);
      const output = [
        `Unix Seconds      : ${sec}`,
        `Unix Milliseconds : ${date.getTime()}`,
        `ISO 8601 (UTC)    : ${date.toISOString()}`,
        `UTC String        : ${date.toUTCString()}`,
        `Local String      : ${date.toLocaleString()}`,
        `Relative          : ${formatDistanceToNow(date, { addSuffix: true })}`,
      ].join('\n');
      return { output, statusMessage: `Parsed ${date.toISOString()}` };
    },
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    category: 'developer',
    description: 'Test regular expressions against sample text and inspect every match and capture group.',
    keywords: ['regex', 'regexp', 'pattern', 'match', 'test'],
    inputLabel: 'Test Text',
    secondaryInputLabel: 'Regex Pattern',
    secondaryInputPlaceholder: 'e.g. ([a-z0-9._-]+)@([a-z0-9.-]+\\.[a-z]{2,})',
    sampleInput: `Contact team@devvault.app or support@example.org.\nBuild #402 finished in 1.8s.`,
    secondarySample: `([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})`,
    options: [
      { key: 'g', label: 'Global (g)', type: 'toggle', defaultValue: true },
      { key: 'i', label: 'Ignore case (i)', type: 'toggle', defaultValue: true },
      { key: 'm', label: 'Multiline (m)', type: 'toggle', defaultValue: false },
    ],
    execute: (input, options, secondaryInput = '') => {
      if (!secondaryInput) return { output: '', statusMessage: 'Enter a regex pattern' };
      const flags = `${options.g ? 'g' : ''}${options.i ? 'i' : ''}${options.m ? 'm' : ''}`;
      try {
        const re = new RegExp(secondaryInput, flags);
        const matches: RegExpExecArray[] = [];
        if (options.g) {
          let m: RegExpExecArray | null;
          while ((m = re.exec(input)) !== null) {
            matches.push(m);
            if (m[0].length === 0) re.lastIndex++;
            if (matches.length >= 200) break;
          }
        } else {
          const single = re.exec(input);
          if (single) matches.push(single);
        }
        if (matches.length === 0) {
          return { output: 'No matches found.', statusMessage: '0 matches' };
        }
        const report = matches
          .map((m, i) => {
            const groups = m.slice(1).map((g, gi) => `  Group ${gi + 1}: ${g ?? 'undefined'}`).join('\n');
            return `Match ${i + 1} [index ${m.index}]: "${m[0]}"${groups ? '\n' + groups : ''}`;
          })
          .join('\n\n');
        return { output: report, statusMessage: `${matches.length} match(es) found` };
      } catch (e) {
        return { output: '', error: `Invalid regex: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'color-converter',
    name: 'Color Converter',
    category: 'developer',
    description: 'Convert HEX colors into RGB, HSL, CSS variables, and check contrast ratios.',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag'],
    customView: 'color-converter',
    sampleInput: '#C6FF4D',
    execute: (input) => {
      const rgb = hexToRgb(input);
      if (!rgb) return { output: '', error: 'Enter a valid 3- or 6-digit HEX color (e.g. #C6FF4D).' };
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const out = [
        `HEX : #${input.trim().replace(/^#/, '').toUpperCase()}`,
        `RGB : rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
        `HSL : hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
        `CSS : --brand-color: ${input.trim().startsWith('#') ? input.trim().toUpperCase() : '#' + input.trim().toUpperCase()};`,
      ].join('\n');
      return { output: out, statusMessage: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` };
    },
  },
  {
    id: 'css-formatter',
    name: 'CSS Formatter',
    category: 'developer',
    description: 'Beautify minified or messy CSS stylesheets with js-beautify.',
    keywords: ['css', 'format', 'beautify', 'indent', 'stylesheet'],
    language: 'css',
    sampleInput: `.card{background:#20231d;border:1px solid #41463a;padding:16px;color:#f4f5ef}.card:hover{border-color:#c6ff4d}`,
    options: [
      {
        key: 'indent',
        label: 'Indent size',
        type: 'select',
        defaultValue: '2',
        choices: [
          { label: '2 spaces', value: '2' },
          { label: '4 spaces', value: '4' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const output = beautify.css(input, { indent_size: Number(options.indent) || 2 });
      return { output, statusMessage: 'Formatted CSS' };
    },
  },
  {
    id: 'html-formatter',
    name: 'HTML Formatter',
    category: 'developer',
    description: 'Indent and clean up HTML markup using js-beautify.',
    keywords: ['html', 'format', 'beautify', 'indent', 'markup'],
    language: 'html',
    sampleInput: `<div class="panel"><h2>DevVault</h2><p>Local-first <strong>developer</strong> tools.</p></div>`,
    options: [
      {
        key: 'indent',
        label: 'Indent size',
        type: 'select',
        defaultValue: '2',
        choices: [
          { label: '2 spaces', value: '2' },
          { label: '4 spaces', value: '4' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const output = beautify.html(input, { indent_size: Number(options.indent) || 2 });
      return { output, statusMessage: 'Formatted HTML' };
    },
  },
  {
    id: 'js-formatter',
    name: 'JavaScript Formatter',
    category: 'developer',
    description: 'Format JavaScript and JSON-like snippets cleanly with js-beautify.',
    keywords: ['javascript', 'js', 'format', 'beautify', 'code'],
    language: 'javascript',
    sampleInput: `function greet(name){const msg=\`Hello, \${name}\`;if(name){return msg.toUpperCase();}return'Guest';}`,
    options: [
      {
        key: 'indent',
        label: 'Indent size',
        type: 'select',
        defaultValue: '2',
        choices: [
          { label: '2 spaces', value: '2' },
          { label: '4 spaces', value: '4' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const output = beautify.js(input, { indent_size: Number(options.indent) || 2 });
      return { output, statusMessage: 'Formatted JavaScript' };
    },
  },
  {
    id: 'cron-helper',
    name: 'Cron Expression Helper',
    category: 'developer',
    description: 'Decode 5-field cron schedules into plain English and preview quick presets.',
    keywords: ['cron', 'schedule', 'crontab', 'interval', 'timer'],
    customView: 'cron-helper',
    sampleInput: '*/15 9-17 * * 1-5',
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      try {
        return { output: explainCron(input), statusMessage: 'Valid 5-field cron expression' };
      } catch (e) {
        return { output: '', error: (e as Error).message };
      }
    },
  },
];
