import { generateSecureToken, hmacSign } from '../../services/crypto';
import { decodeJwtParts } from '../encoder';
import type { ToolDefinition } from '../../types';

export function estimatePasswordStrength(password: string) {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  const entropy = password.length > 0 && pool > 0 ? password.length * Math.log2(pool) : 0;
  let score = 0;
  if (entropy >= 28) score = 1;
  if (entropy >= 45) score = 2;
  if (entropy >= 65) score = 3;
  if (entropy >= 85) score = 4;

  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const guessesPerSec = 1e10; // offline fast GPU guess estimate
  const seconds = Math.pow(2, entropy) / guessesPerSec;

  const crackTime =
    entropy === 0
      ? 'Instant'
      : seconds < 1
      ? 'Less than 1 second'
      : seconds < 60
      ? `${Math.round(seconds)} seconds`
      : seconds < 3600
      ? `${Math.round(seconds / 60)} minutes`
      : seconds < 86400
      ? `${Math.round(seconds / 3600)} hours`
      : seconds < 31536000
      ? `${Math.round(seconds / 86400)} days`
      : seconds < 31536000 * 1000
      ? `${Math.round(seconds / 31536000)} years`
      : 'Centuries+';

  const checks = [
    { label: 'At least 12 characters', pass: password.length >= 12 },
    { label: 'Lowercase letter', pass: /[a-z]/.test(password) },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Number (0-9)', pass: /\d/.test(password) },
    { label: 'Special symbol', pass: /[^a-zA-Z0-9]/.test(password) },
    { label: 'No repeated 3+ chars', pass: !/(.)\1\1/.test(password) },
  ];

  return { entropy: Math.round(entropy * 10) / 10, score, label: labels[score], crackTime, checks };
}

export const securityTools: ToolDefinition[] = [
  {
    id: 'password-strength',
    name: 'Password Strength Estimator',
    category: 'security',
    description: 'Estimate password entropy bits, offline crack time, and composition checks locally.',
    keywords: ['password', 'strength', 'entropy', 'security', 'audit'],
    customView: 'password-strength',
    sampleInput: 'V4ult!Forge#2026',
    execute: (input) => {
      const stats = estimatePasswordStrength(input);
      const output = [
        `Rating     : ${stats.label} (${stats.score}/4)`,
        `Entropy    : ${stats.entropy} bits`,
        `Crack time : ~${stats.crackTime} (at 10B guesses/s)`,
        '',
        ...stats.checks.map((c) => `${c.pass ? '[PASS]' : '[MISS]'} ${c.label}`),
      ].join('\n');
      return { output, statusMessage: `${stats.label} · ${stats.entropy} bits` };
    },
  },
  {
    id: 'hmac-generator',
    name: 'HMAC Generator',
    category: 'security',
    description: 'Sign messages with HMAC-SHA-256, SHA-384, or SHA-512 using the native Web Crypto API.',
    keywords: ['hmac', 'signature', 'sha256', 'webhook', 'crypto'],
    inputLabel: 'Message',
    secondaryInputLabel: 'Secret Key',
    secondaryInputPlaceholder: 'Enter signing secret...',
    sampleInput: '{"event":"deploy.succeeded","id":"evt_123"}',
    secondarySample: 'devvault-local-secret-key',
    options: [
      {
        key: 'algorithm',
        label: 'Algorithm',
        type: 'select',
        defaultValue: 'SHA-256',
        choices: [
          { label: 'HMAC-SHA-256', value: 'SHA-256' },
          { label: 'HMAC-SHA-384', value: 'SHA-384' },
          { label: 'HMAC-SHA-512', value: 'SHA-512' },
        ],
      },
      {
        key: 'encoding',
        label: 'Output',
        type: 'select',
        defaultValue: 'hex',
        choices: [
          { label: 'Hex', value: 'hex' },
          { label: 'Base64', value: 'base64' },
        ],
      },
    ],
    execute: async (input, options, secondaryInput = '') => {
      if (!input || !secondaryInput) {
        return { output: '', statusMessage: 'Provide both message and secret key' };
      }
      const sig = await hmacSign(
        options.algorithm as 'SHA-256' | 'SHA-384' | 'SHA-512',
        secondaryInput,
        input,
        options.encoding as 'hex' | 'base64'
      );
      return { output: sig, statusMessage: `HMAC-${options.algorithm} (${options.encoding})` };
    },
  },
  {
    id: 'random-token-generator',
    name: 'Random Token Generator',
    category: 'security',
    description: 'Generate cryptographically secure API tokens in hex, base64url, or alphanumeric format.',
    keywords: ['token', 'api key', 'secret', 'csprng', 'hex', 'base64url'],
    inputLabel: 'Byte length (8–128)',
    sampleInput: '32',
    options: [
      {
        key: 'format',
        label: 'Format',
        type: 'select',
        defaultValue: 'base64url',
        choices: [
          { label: 'Base64URL', value: 'base64url' },
          { label: 'Hex', value: 'hex' },
          { label: 'Alphanumeric', value: 'alphanumeric' },
        ],
      },
      { key: 'count', label: 'Quantity', type: 'number', defaultValue: 3, min: 1, max: 20 },
    ],
    execute: (input, options) => {
      const len = Math.min(128, Math.max(8, parseInt(input, 10) || 32));
      const count = Math.min(20, Math.max(1, Number(options.count) || 1));
      const format = options.format as 'hex' | 'base64url' | 'alphanumeric';
      const tokens = Array.from({ length: count }, () => generateSecureToken(len, format));
      return { output: tokens.join('\n'), statusMessage: `Generated ${count} ${format} token(s)` };
    },
  },
  {
    id: 'jwt-payload-inspector',
    name: 'JWT Payload Inspector',
    category: 'security',
    description: 'Audit JWT claims (iss, sub, aud, iat, exp, nbf) with human-readable timestamps and expiry status.',
    keywords: ['jwt', 'claims', 'inspector', 'security', 'auth', 'exp'],
    language: 'json',
    customView: 'jwt-inspector',
    sampleInput:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJkZXZ2YXVsdC5hcHAiLCJzdWIiOiJ1c3JfMDE5MyIsImF1ZCI6IndlYi1jbGllbnQiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3MzU2ODk2MDAsImV4cCI6MTkyNDkwNTYwMH0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      try {
        const { header, payload } = decodeJwtParts(input);
        const lines = Object.entries(payload).map(([k, v]) => {
          if (['iat', 'exp', 'nbf'].includes(k) && typeof v === 'number') {
            return `${k.padEnd(8)}: ${v} (${new Date(v * 1000).toISOString()})`;
          }
          return `${k.padEnd(8)}: ${JSON.stringify(v)}`;
        });
        return {
          output: `HEADER: ${JSON.stringify(header)}\n\nCLAIMS:\n${lines.join('\n')}`,
          statusMessage: `Inspected ${Object.keys(payload).length} claim(s)`,
        };
      } catch (e) {
        return { output: '', error: (e as Error).message };
      }
    },
  },
];
