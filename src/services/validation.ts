import { z } from 'zod';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export const MAX_JSON_DEPTH = 32;
export const MAX_IMPORT_BYTES = 2_000_000;

export function stripDangerousKeys(value: unknown, depth = 0): unknown {
  if (depth > MAX_JSON_DEPTH) {
    throw new Error(`Input nesting exceeds safe depth limit (${MAX_JSON_DEPTH}).`);
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item, depth + 1));
  }
  if (value !== null && typeof value === 'object') {
    const clean = Object.create(null) as Record<string, unknown>;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = stripDangerousKeys(v, depth + 1);
    }
    return { ...clean };
  }
  return value;
}

export function safeJsonParse(raw: string, maxChars = 500_000): unknown {
  if (raw.length > maxChars) {
    throw new Error(`JSON input exceeds safe limit (${maxChars.toLocaleString()} chars).`);
  }
  const parsed = JSON.parse(raw);
  return stripDangerousKeys(parsed);
}

export function safeExternalUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:') {
      return u.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export const UserPreferencesSchema = z.object({
  theme: z.enum(['dark', 'dim', 'contrast']).default('dark'),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#C6FF4D'),
  editorFontSize: z.number().int().min(11).max(20).default(13),
  wordWrap: z.boolean().default(true),
  lineNumbers: z.boolean().default(true),
  autoSaveHistory: z.boolean().default(true),
  autoRun: z.boolean().default(true),
  maxInputChars: z.number().int().min(10_000).max(2_000_000).default(500_000),
});

export const StringArraySchema = z.array(z.string().max(120)).max(200);

export const SnippetItemSchema = z.object({
  id: z.string().min(1).max(120),
  title: z.string().min(1).max(200),
  language: z.string().min(1).max(40).default('text'),
  category: z.string().min(1).max(60).default('General'),
  content: z.string().max(200_000),
  toolId: z.string().max(120).optional(),
  createdAt: z.number().finite(),
  updatedAt: z.number().finite(),
});

export const SnippetsImportSchema = z.array(SnippetItemSchema).max(500);

export const SettingsBackupSchema = z.object({
  prefs: UserPreferencesSchema.partial(),
  favorites: StringArraySchema.optional(),
});

export function validateJsonFile(file: File): void {
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error(`File exceeds ${(MAX_IMPORT_BYTES / 1_000_000).toFixed(1)} MB limit.`);
  }
  const nameOk = file.name.toLowerCase().endsWith('.json');
  const mimeOk = !file.type || file.type === 'application/json' || file.type === 'text/plain';
  if (!nameOk && !mimeOk) {
    throw new Error('Only JSON backup files are accepted.');
  }
}
