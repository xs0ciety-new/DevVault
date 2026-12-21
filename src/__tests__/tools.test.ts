import { describe, it, expect, beforeAll } from 'vitest';
import { webcrypto } from 'node:crypto';
import { ALL_TOOLS, CATEGORIES, getToolById, searchTools } from '../tools/registry';
import { renderMarkdownToSafeHtml, sanitizeHtml } from '../services/sanitize';
import {
  safeExternalUrl,
  safeJsonParse,
  SettingsBackupSchema,
  SnippetsImportSchema,
  stripDangerousKeys,
} from '../services/validation';

beforeAll(() => {
  if (!globalThis.crypto) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto });
  }
});

describe('DevVault Tool Registry', () => {
  it('registers at least 45 unique tools across 7 categories', () => {
    expect(ALL_TOOLS.length).toBeGreaterThanOrEqual(45);
    expect(CATEGORIES.length).toBe(7);
    const ids = new Set(ALL_TOOLS.map((t) => t.id));
    expect(ids.size).toBe(ALL_TOOLS.length);
  });

  it('supports instant search by keyword and category', () => {
    expect(searchTools('jwt').length).toBeGreaterThanOrEqual(2);
    expect(searchTools('', 'json').length).toBe(8);
    expect(searchTools('nonexistent-tool-xyz').length).toBe(0);
  });
});

describe('Every tool executes cleanly on its sample input', () => {
  for (const tool of ALL_TOOLS) {
    it(`${tool.name} (${tool.id})`, async () => {
      const defaults: Record<string, string | boolean | number> = {};
      for (const opt of tool.options || []) defaults[opt.key] = opt.defaultValue;
      const result = await tool.execute(tool.sampleInput, defaults, tool.secondarySample);
      expect(result).toBeDefined();
      expect(typeof result.output).toBe('string');
      expect(result.error).toBeUndefined();
    });
  }
});

describe('Malformed input & error handling', () => {
  it('JSON Formatter rejects invalid JSON', async () => {
    const tool = getToolById('json-formatter')!;
    const res = await tool.execute('{bad json}', {});
    expect(res.error).toBeTruthy();
  });

  it('Base64 Decoder rejects invalid base64', async () => {
    const tool = getToolById('base64-decoder')!;
    const res = await tool.execute('!!!invalid@@@', { urlSafe: false });
    expect(res.error).toBeTruthy();
  });

  it('JWT Decoder rejects malformed token', async () => {
    const tool = getToolById('jwt-decoder')!;
    const res = await tool.execute('not-a-jwt', {});
    expect(res.error).toBeTruthy();
  });

  it('Regex Tester rejects invalid regex pattern', async () => {
    const tool = getToolById('regex-tester')!;
    const res = await tool.execute('hello', { g: true }, '[unclosed');
    expect(res.error).toBeTruthy();
  });
});

describe('Security regression tests', () => {
  it('strips script tags and inline event handlers', () => {
    const dirty = `<img src="x" onerror="alert(1)"><script>alert('xss')</script><b>safe</b>`;
    const clean = sanitizeHtml(dirty);
    expect(clean.toLowerCase()).not.toContain('<script');
    expect(clean.toLowerCase()).not.toContain('onerror');
    expect(clean).toContain('<b>safe</b>');
  });

  it('does not render javascript: URLs as clickable links in Markdown preview', () => {
    const md = `[click me](javascript:alert(1)) and [safe](https://devvault.app)`;
    const html = renderMarkdownToSafeHtml(md);
    expect(html.toLowerCase()).not.toContain('href="javascript:');
    expect(html).toContain('<a href="https://devvault.app"');
  });

  it('blocks unsafe external URL schemes', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBe('');
    expect(safeExternalUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(safeExternalUrl('https://devvault.app')).toBe('https://devvault.app/');
  });

  it('strips prototype-pollution keys from parsed JSON', () => {
    const payload = '{"safe":1,"__proto__":{"polluted":true},"constructor":{"bad":1}}';
    const clean = safeJsonParse(payload) as Record<string, unknown>;
    expect(clean.safe).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(clean, 'constructor')).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects excessively deeply nested JSON structures', () => {
    let deep: unknown = { leaf: true };
    for (let i = 0; i < 40; i++) deep = { nested: deep };
    expect(() => stripDangerousKeys(deep)).toThrow(/depth limit/i);
  });

  it('rejects malformed snippet and settings backup imports', () => {
    expect(SnippetsImportSchema.safeParse([{ invalid: true }]).success).toBe(false);
    expect(
      SettingsBackupSchema.safeParse({
        prefs: { theme: 'neon', accent: 'javascript:alert(1)' },
      }).success
    ).toBe(false);
    expect(
      SettingsBackupSchema.safeParse({
        prefs: { theme: 'dark', accent: '#C6FF4D', editorFontSize: 14 },
      }).success
    ).toBe(true);
  });
});
