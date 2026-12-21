import { diffLines, diffWords } from 'diff';
import type { ToolDefinition } from '../../types';

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-.\/]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation',
  'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat',
  'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit', 'esse',
  'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
];

export const textTools: ToolDefinition[] = [
  {
    id: 'case-converter',
    name: 'Case Converter',
    category: 'text',
    description: 'Convert identifiers and prose between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and more.',
    keywords: ['case', 'camel', 'snake', 'kebab', 'pascal', 'upper', 'lower', 'title'],
    sampleInput: 'devVault developer toolkit v1',
    options: [
      {
        key: 'format',
        label: 'Target case',
        type: 'select',
        defaultValue: 'all',
        choices: [
          { label: 'Show all formats', value: 'all' },
          { label: 'camelCase', value: 'camel' },
          { label: 'PascalCase', value: 'pascal' },
          { label: 'snake_case', value: 'snake' },
          { label: 'kebab-case', value: 'kebab' },
          { label: 'CONSTANT_CASE', value: 'constant' },
          { label: 'Title Case', value: 'title' },
          { label: 'UPPERCASE', value: 'upper' },
          { label: 'lowercase', value: 'lower' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const words = splitWords(input).map((w) => w.toLowerCase());
      const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
      const map: Record<string, string> = {
        camel: words.map((w, i) => (i === 0 ? w : cap(w))).join(''),
        pascal: words.map(cap).join(''),
        snake: words.join('_'),
        kebab: words.join('-'),
        constant: words.join('_').toUpperCase(),
        title: words.map(cap).join(' '),
        sentence: input.charAt(0).toUpperCase() + input.slice(1).toLowerCase(),
        upper: input.toUpperCase(),
        lower: input.toLowerCase(),
      };
      if (options.format === 'all') {
        const output = Object.entries(map)
          .map(([k, v]) => `${k.padEnd(10)} : ${v}`)
          .join('\n');
        return { output, statusMessage: 'Converted into 9 casing styles' };
      }
      return { output: map[String(options.format)] || input, statusMessage: `Converted to ${options.format}` };
    },
  },
  {
    id: 'text-counter',
    name: 'Text Counter',
    category: 'text',
    description: 'Count characters, words, sentences, paragraphs, lines, UTF-8 bytes, and estimated reading time.',
    keywords: ['count', 'word', 'character', 'length', 'reading time', 'stats'],
    sampleInput: 'DevVault runs entirely in your browser.\nFormat JSON, decode JWTs, test regex patterns, and manage snippets offline.',
    execute: (input) => {
      const chars = input.length;
      const charsNoSpaces = input.replace(/\s/g, '').length;
      const words = input.trim() ? input.trim().split(/\s+/).length : 0;
      const lines = input ? input.split('\n').length : 0;
      const paragraphs = input.trim() ? input.trim().split(/\n\s*\n/).length : 0;
      const sentences = input.trim() ? (input.match(/[.!?]+(?:\s|$)/g) || []).length || (words ? 1 : 0) : 0;
      const bytes = new Blob([input]).size;
      const readMinutes = Math.max(1, Math.ceil(words / 200));
      const report = [
        `Characters (with spaces)    : ${chars}`,
        `Characters (without spaces) : ${charsNoSpaces}`,
        `Words                       : ${words}`,
        `Sentences                   : ${sentences}`,
        `Paragraphs                  : ${paragraphs}`,
        `Lines                       : ${lines}`,
        `UTF-8 Bytes                 : ${bytes}`,
        `Estimated Reading Time      : ${words ? `~${readMinutes} min` : '0 min'}`,
      ].join('\n');
      return { output: report, statusMessage: `${words} words · ${chars} chars` };
    },
  },
  {
    id: 'text-diff',
    name: 'Text Diff',
    category: 'text',
    description: 'Compare two blocks of text by line or word and highlight every insertion and deletion.',
    keywords: ['diff', 'compare', 'text', 'patch', 'merge'],
    customView: 'diff-view',
    inputLabel: 'Original Text',
    secondaryInputLabel: 'Changed Text',
    sampleInput: `server:\n  host: 127.0.0.1\n  port: 3000\n  debug: true`,
    secondarySample: `server:\n  host: 0.0.0.0\n  port: 8080\n  debug: false\n  tls: true`,
    options: [
      {
        key: 'mode',
        label: 'Granularity',
        type: 'select',
        defaultValue: 'lines',
        choices: [
          { label: 'Line diff', value: 'lines' },
          { label: 'Word diff', value: 'words' },
        ],
      },
    ],
    execute: (input, options, secondaryInput = '') => {
      if (!input && !secondaryInput) return { output: '' };
      if (options.mode === 'words') {
        const parts = diffWords(input, secondaryInput);
        const output = parts
          .map((p) => (p.added ? `[+${p.value}]` : p.removed ? `[-${p.value}]` : p.value))
          .join('');
        return { output, statusMessage: 'Word-level diff computed' };
      }
      const parts = diffLines(input, secondaryInput);
      const added = parts.filter((p) => p.added).reduce((s, p) => s + (p.count || 0), 0);
      const removed = parts.filter((p) => p.removed).reduce((s, p) => s + (p.count || 0), 0);
      const output = parts
        .map((p) =>
          p.value
            .replace(/\n$/, '')
            .split('\n')
            .map((l) => `${p.added ? '+ ' : p.removed ? '- ' : '  '}${l}`)
            .join('\n')
        )
        .join('\n');
      return { output, statusMessage: `+${added} added · -${removed} removed` };
    },
  },
  {
    id: 'remove-duplicate-lines',
    name: 'Remove Duplicate Lines',
    category: 'text',
    description: 'Deduplicate lists and log output while keeping the first occurrence order.',
    keywords: ['duplicate', 'unique', 'dedupe', 'lines', 'clean'],
    sampleInput: `alpha\nbeta\nAlpha\ngamma\nbeta\ndelta\nalpha`,
    options: [
      { key: 'caseSensitive', label: 'Case sensitive', type: 'toggle', defaultValue: true },
      { key: 'trim', label: 'Trim whitespace', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input) return { output: '' };
      const lines = input.split('\n');
      const seen = new Set<string>();
      const out: string[] = [];
      for (const raw of lines) {
        const line = options.trim ? raw.trim() : raw;
        const key = options.caseSensitive ? line : line.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(line);
        }
      }
      const removed = lines.length - out.length;
      return { output: out.join('\n'), statusMessage: `Removed ${removed} duplicate line(s)` };
    },
  },
  {
    id: 'sort-lines',
    name: 'Sort Lines',
    category: 'text',
    description: 'Sort lines alphabetically, numerically, by character length, or reverse order.',
    keywords: ['sort', 'order', 'lines', 'alphabetical', 'length'],
    sampleInput: `zod\nreact\nvite\ntailwind\nzustand\ndiff`,
    options: [
      {
        key: 'order',
        label: 'Order',
        type: 'select',
        defaultValue: 'asc',
        choices: [
          { label: 'A → Z', value: 'asc' },
          { label: 'Z → A', value: 'desc' },
          { label: 'Natural numeric', value: 'numeric' },
          { label: 'Shortest first', value: 'length-asc' },
          { label: 'Longest first', value: 'length-desc' },
          { label: 'Reverse', value: 'reverse' },
        ],
      },
      { key: 'ignoreEmpty', label: 'Remove blank lines', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input) return { output: '' };
      let lines = input.split('\n');
      if (options.ignoreEmpty) lines = lines.filter((l) => l.trim().length > 0);
      switch (options.order) {
        case 'desc':
          lines.sort((a, b) => b.localeCompare(a));
          break;
        case 'numeric':
          lines.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
          break;
        case 'length-asc':
          lines.sort((a, b) => a.length - b.length);
          break;
        case 'length-desc':
          lines.sort((a, b) => b.length - a.length);
          break;
        case 'reverse':
          lines.reverse();
          break;
        default:
          lines.sort((a, b) => a.localeCompare(b));
      }
      return { output: lines.join('\n'), statusMessage: `Sorted ${lines.length} line(s)` };
    },
  },
  {
    id: 'slug-generator',
    name: 'Slug Generator',
    category: 'text',
    description: 'Create clean, URL-ready slugs with customizable separators and Unicode normalization.',
    keywords: ['slug', 'url', 'seo', 'permalink', 'kebab'],
    sampleInput: 'DevVault 1.0: Local-First Developer Toolkit & Utilities!',
    options: [
      {
        key: 'separator',
        label: 'Separator',
        type: 'select',
        defaultValue: '-',
        choices: [
          { label: 'Hyphen (-)', value: '-' },
          { label: 'Underscore (_)', value: '_' },
        ],
      },
      { key: 'lowercase', label: 'Lowercase', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      const sep = String(options.separator || '-');
      let slug = input
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9\s-_]/g, '')
        .trim()
        .replace(/[\s_-]+/g, sep);
      if (options.lowercase) slug = slug.toLowerCase();
      return { output: slug, statusMessage: `Length: ${slug.length} chars` };
    },
  },
  {
    id: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Generator',
    category: 'text',
    description: 'Generate placeholder paragraphs, sentences, or words for UI mockups and layout testing.',
    keywords: ['lorem', 'ipsum', 'placeholder', 'dummy', 'text'],
    sampleInput: '3',
    inputLabel: 'Count (1–50)',
    options: [
      {
        key: 'unit',
        label: 'Unit',
        type: 'select',
        defaultValue: 'paragraphs',
        choices: [
          { label: 'Paragraphs', value: 'paragraphs' },
          { label: 'Sentences', value: 'sentences' },
          { label: 'Words', value: 'words' },
        ],
      },
    ],
    execute: (input, options) => {
      const count = Math.min(50, Math.max(1, parseInt(input, 10) || 3));
      const makeSentence = (offset: number, wordCount = 12) => {
        const words = Array.from({ length: wordCount }, (_, i) => LOREM_WORDS[(offset + i) % LOREM_WORDS.length]);
        words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
        return `${words.join(' ')}.`;
      };
      if (options.unit === 'words') {
        const words = Array.from({ length: count }, (_, i) => LOREM_WORDS[i % LOREM_WORDS.length]);
        return { output: words.join(' '), statusMessage: `Generated ${count} word(s)` };
      }
      if (options.unit === 'sentences') {
        const s = Array.from({ length: count }, (_, i) => makeSentence(i * 7, 10 + (i % 6)));
        return { output: s.join(' '), statusMessage: `Generated ${count} sentence(s)` };
      }
      const paras = Array.from({ length: count }, (_, p) =>
        Array.from({ length: 4 }, (_, s) => makeSentence(p * 19 + s * 7, 11 + ((p + s) % 5))).join(' ')
      );
      return { output: paras.join('\n\n'), statusMessage: `Generated ${count} paragraph(s)` };
    },
  },
  {
    id: 'whitespace-cleaner',
    name: 'Whitespace Cleaner',
    category: 'text',
    description: 'Trim lines, collapse repeated spaces, convert tabs to spaces, and strip empty lines.',
    keywords: ['whitespace', 'trim', 'spaces', 'blank', 'clean'],
    sampleInput: `  Hello    DevVault   \n\n\n\tIndented   line   with\ttabs  \n   Final   line  `,
    options: [
      { key: 'trimLines', label: 'Trim each line', type: 'toggle', defaultValue: true },
      { key: 'collapseSpaces', label: 'Collapse multiple spaces', type: 'toggle', defaultValue: true },
      { key: 'removeBlank', label: 'Remove blank lines', type: 'toggle', defaultValue: false },
    ],
    execute: (input, options) => {
      if (!input) return { output: '' };
      let lines = input.replace(/\r\n/g, '\n').split('\n');
      if (options.trimLines) lines = lines.map((l) => l.trim());
      if (options.collapseSpaces) lines = lines.map((l) => l.replace(/[ \t]+/g, ' '));
      if (options.removeBlank) lines = lines.filter((l) => l.length > 0);
      return { output: lines.join('\n'), statusMessage: `Cleaned ${lines.length} line(s)` };
    },
  },
  {
    id: 'markdown-preview',
    name: 'Markdown Preview',
    category: 'text',
    description: 'Write Markdown and preview sanitized HTML output side by side using DOMPurify.',
    keywords: ['markdown', 'preview', 'md', 'html', 'render'],
    language: 'markdown',
    customView: 'markdown-preview',
    sampleInput: `# DevVault Notes\n\nWrite **clean** documentation with *live* sanitized previews.\n\n- Local-first processing\n- Zero backend calls\n- Keyboard shortcuts with \`Ctrl + K\`\n\n\`\`\`json\n{\n  "status": "ready"\n}\n\`\`\``,
    execute: (input) => ({
      output: input,
      statusMessage: `${input.length} chars rendered`,
    }),
  },
];
