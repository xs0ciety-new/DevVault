import type { CategoryMeta, ToolCategory, ToolDefinition } from '../types';
import { jsonTools } from './json';
import { encoderTools } from './encoder';
import { textTools } from './text';
import { developerTools } from './developer';
import { webTools } from './web';
import { converterTools } from './converter';
import { securityTools } from './security';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'json',
    name: 'JSON Tools',
    shortName: 'JSON',
    description: 'Format, minify, validate, diff, flatten, and explore JSON payloads.',
    iconName: 'Braces',
  },
  {
    id: 'encoder',
    name: 'Encoder & Decoder',
    shortName: 'Encoding',
    description: 'Base64, URL, HTML entities, JWT decoding, Hex, and Binary conversions.',
    iconName: 'Binary',
  },
  {
    id: 'text',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Case transforms, diffs, counters, deduplication, sorting, slugs, and Markdown.',
    iconName: 'Type',
  },
  {
    id: 'developer',
    name: 'Developer Utilities',
    shortName: 'Developer',
    description: 'UUIDs, hashes, timestamps, regex testing, colors, formatters, and cron.',
    iconName: 'Terminal',
  },
  {
    id: 'web',
    name: 'Web Utilities',
    shortName: 'Web',
    description: 'Sandboxed HTML preview, gradients, SEO tags, QR codes, favicons, and OG cards.',
    iconName: 'Globe',
  },
  {
    id: 'converter',
    name: 'Data & Conversion',
    shortName: 'Data',
    description: 'Bases, CSS units, bytes, dates, epochs, CSV tables, and XML validation.',
    iconName: 'ArrowLeftRight',
  },
  {
    id: 'security',
    name: 'Security Utilities',
    shortName: 'Security',
    description: 'Password entropy, HMAC signing, secure tokens, and JWT claim audits.',
    iconName: 'ShieldCheck',
  },
];

export const ALL_TOOLS: ToolDefinition[] = [
  ...jsonTools,
  ...encoderTools,
  ...textTools,
  ...developerTools,
  ...webTools,
  ...converterTools,
  ...securityTools,
];

export function getToolById(id: string): ToolDefinition | undefined {
  return ALL_TOOLS.find((t) => t.id === id);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return ALL_TOOLS.filter((t) => t.category === category);
}

export function getCategoryMeta(category: ToolCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
}

export function searchTools(query: string, category: ToolCategory | 'all' = 'all'): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  return ALL_TOOLS.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      tool.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
}
