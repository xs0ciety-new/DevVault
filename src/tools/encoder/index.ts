import type { ToolDefinition } from '../../types';

function utf8ToBase64(str: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

function base64ToUtf8(b64: string, urlSafe = false): string {
  let clean = b64.trim();
  if (urlSafe || clean.includes('-') || clean.includes('_')) {
    clean = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4) clean += '=';
  }
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function decodeJwtParts(token: string) {
  const parts = token.trim().split('.');
  if (parts.length < 2 || parts.length > 3) {
    throw new Error('JWT must contain 2 or 3 dot-separated segments.');
  }
  const header = JSON.parse(base64ToUtf8(parts[0], true));
  const payload = JSON.parse(base64ToUtf8(parts[1], true));
  return { header, payload, signature: parts[2] || '' };
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfZGV2dmF1bHQiLCJuYW1lIjoiQWx5YSBQcmF0YW1hIiwicm9sZSI6ImVuZ2luZWVyIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE5MjQ5MDU2MDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const encoderTools: ToolDefinition[] = [
  {
    id: 'base64-encoder',
    name: 'Base64 Encoder',
    category: 'encoder',
    description: 'Encode UTF-8 text into standard or URL-safe Base64 strings without losing multibyte characters.',
    keywords: ['base64', 'encode', 'utf8', 'url-safe'],
    sampleInput: 'DevVault — Tools. Build. Simplify.',
    options: [{ key: 'urlSafe', label: 'URL-safe output', type: 'toggle', defaultValue: false }],
    execute: (input, options) => {
      if (!input) return { output: '' };
      try {
        const output = utf8ToBase64(input, Boolean(options.urlSafe));
        return { output, statusMessage: `${output.length} chars encoded` };
      } catch (e) {
        return { output: '', error: `Encoding failed: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'base64-decoder',
    name: 'Base64 Decoder',
    category: 'encoder',
    description: 'Decode standard or URL-safe Base64 strings back into readable UTF-8 text.',
    keywords: ['base64', 'decode', 'utf8', 'atob'],
    sampleInput: 'RGV2VmF1bHQg4oCUIDAuMS4w',
    options: [{ key: 'urlSafe', label: 'URL-safe input', type: 'toggle', defaultValue: true }],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      try {
        const output = base64ToUtf8(input, Boolean(options.urlSafe));
        return { output, statusMessage: `Decoded ${output.length} characters` };
      } catch (e) {
        return { output: '', error: `Invalid Base64: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder',
    category: 'encoder',
    description: 'Percent-encode query parameters or full URLs using encodeURIComponent or encodeURI.',
    keywords: ['url', 'encode', 'percent', 'query', 'uri'],
    sampleInput: 'https://devvault.app/search?q=json diff & format=true',
    options: [
      {
        key: 'mode',
        label: 'Function',
        type: 'select',
        defaultValue: 'component',
        choices: [
          { label: 'encodeURIComponent', value: 'component' },
          { label: 'encodeURI', value: 'uri' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input) return { output: '' };
      const output =
        options.mode === 'uri' ? encodeURI(input) : encodeURIComponent(input);
      return { output, statusMessage: 'URL encoded' };
    },
  },
  {
    id: 'url-decoder',
    name: 'URL Decoder',
    category: 'encoder',
    description: 'Decode percent-encoded URLs and query parameter strings back into plain text.',
    keywords: ['url', 'decode', 'percent', 'uri'],
    sampleInput: 'https%3A%2F%2Fdevvault.app%2Fsearch%3Fq%3Djson%20diff%20%26%20format%3Dtrue',
    execute: (input) => {
      if (!input) return { output: '' };
      try {
        const output = decodeURIComponent(input.replace(/\+/g, ' '));
        return { output, statusMessage: 'URL decoded' };
      } catch (e) {
        return { output: '', error: `Malformed URI sequence: ${(e as Error).message}` };
      }
    },
  },
  {
    id: 'html-entity-encoder',
    name: 'HTML Entity Encoder',
    category: 'encoder',
    description: 'Escape special HTML characters into safe entities to prevent markup injection.',
    keywords: ['html', 'entity', 'encode', 'escape', 'xss'],
    language: 'html',
    sampleInput: '<button class="primary" onclick="alert(\'hi\')">Save & Exit</button>',
    options: [{ key: 'numeric', label: 'Use numeric entities', type: 'toggle', defaultValue: false }],
    execute: (input, options) => {
      if (!input) return { output: '' };
      if (options.numeric) {
        return {
          output: Array.from(input)
            .map((ch) => (/[&<>"']/.test(ch) ? `&#${ch.charCodeAt(0)};` : ch))
            .join(''),
          statusMessage: 'Encoded with numeric HTML entities',
        };
      }
      return {
        output: input.replace(/[&<>"']/g, (ch) => HTML_ENTITY_MAP[ch] || ch),
        statusMessage: 'Encoded with named HTML entities',
      };
    },
  },
  {
    id: 'html-entity-decoder',
    name: 'HTML Entity Decoder',
    category: 'encoder',
    description: 'Decode named and numeric HTML entities back into literal characters.',
    keywords: ['html', 'entity', 'decode', 'unescape'],
    sampleInput: '&lt;div class=&quot;card&quot;&gt;Tools &amp; Utilities &#39;2026&#39;&lt;/div&gt;',
    execute: (input) => {
      if (!input) return { output: '' };
      const named: Record<string, string> = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&apos;': "'",
        '&nbsp;': ' ',
      };
      const output = input
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
        .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (m) => named[m] || m);
      return { output, statusMessage: 'Decoded HTML entities' };
    },
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    category: 'encoder',
    description: 'Decode JSON Web Token header and payload locally. Never sends tokens to any server.',
    keywords: ['jwt', 'token', 'decode', 'header', 'payload', 'auth'],
    language: 'json',
    customView: 'jwt-inspector',
    sampleInput: SAMPLE_JWT,
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      try {
        const parts = decodeJwtParts(input);
        const now = Math.floor(Date.now() / 1000);
        const expStatus =
          typeof parts.payload.exp === 'number'
            ? parts.payload.exp < now
              ? 'Expired'
              : 'Active'
            : 'No exp claim';
        return {
          output: JSON.stringify(parts, null, 2),
          statusMessage: `Algorithm: ${parts.header.alg || 'unknown'} · ${expStatus}`,
        };
      } catch (e) {
        return { output: '', error: (e as Error).message };
      }
    },
  },
  {
    id: 'hex-converter',
    name: 'Hex Converter',
    category: 'encoder',
    description: 'Convert UTF-8 text to hexadecimal bytes and back.',
    keywords: ['hex', 'hexadecimal', 'encode', 'decode', 'bytes'],
    sampleInput: 'DevVault',
    options: [
      {
        key: 'mode',
        label: 'Direction',
        type: 'select',
        defaultValue: 'to-hex',
        choices: [
          { label: 'Text → Hex', value: 'to-hex' },
          { label: 'Hex → Text', value: 'to-text' },
        ],
      },
      { key: 'spaced', label: 'Space between bytes', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      if (options.mode === 'to-text') {
        const clean = input.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
        if (clean.length % 2 !== 0) {
          return { output: '', error: 'Hex string must have an even number of hex characters.' };
        }
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < clean.length; i += 2) {
          bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
        }
        return { output: new TextDecoder().decode(bytes), statusMessage: `Decoded ${bytes.length} byte(s)` };
      }
      const bytes = new TextEncoder().encode(input);
      const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0'));
      return {
        output: hex.join(options.spaced ? ' ' : ''),
        statusMessage: `Encoded ${bytes.length} byte(s)`,
      };
    },
  },
  {
    id: 'binary-converter',
    name: 'Binary Converter',
    category: 'encoder',
    description: 'Convert UTF-8 text to 8-bit binary representation and decode binary back to text.',
    keywords: ['binary', 'bits', 'encode', 'decode', 'ascii'],
    sampleInput: 'Code',
    options: [
      {
        key: 'mode',
        label: 'Direction',
        type: 'select',
        defaultValue: 'to-bin',
        choices: [
          { label: 'Text → Binary', value: 'to-bin' },
          { label: 'Binary → Text', value: 'to-text' },
        ],
      },
    ],
    execute: (input, options) => {
      if (!input.trim()) return { output: '' };
      if (options.mode === 'to-text') {
        const clean = input.replace(/[^01]/g, '');
        if (clean.length % 8 !== 0) {
          return { output: '', error: 'Binary input must be a multiple of 8 bits.' };
        }
        const bytes = new Uint8Array(clean.length / 8);
        for (let i = 0; i < clean.length; i += 8) {
          bytes[i / 8] = parseInt(clean.slice(i, i + 8), 2);
        }
        return { output: new TextDecoder().decode(bytes), statusMessage: `Decoded ${bytes.length} byte(s)` };
      }
      const bytes = new TextEncoder().encode(input);
      const output = Array.from(bytes)
        .map((b) => b.toString(2).padStart(8, '0'))
        .join(' ');
      return { output, statusMessage: `${bytes.length * 8} bits generated` };
    },
  },
];
