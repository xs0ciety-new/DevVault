import beautify from 'js-beautify';
import { differenceInCalendarDays, differenceInHours, differenceInMinutes, addDays, format } from 'date-fns';
import type { ToolDefinition } from '../../types';

function formatBytesTable(bytes: number): string {
  const dec = (n: number) => (n >= 1000 || n === 0 ? n.toFixed(2) : n.toPrecision(4));
  const lines = [
    `Bytes      : ${bytes.toLocaleString()} B`,
    '',
    'Decimal (SI, 1000):',
    `  KB : ${dec(bytes / 1e3)}`,
    `  MB : ${dec(bytes / 1e6)}`,
    `  GB : ${dec(bytes / 1e9)}`,
    `  TB : ${dec(bytes / 1e12)}`,
    '',
    'Binary (IEC, 1024):',
    `  KiB : ${dec(bytes / 1024)}`,
    `  MiB : ${dec(bytes / 1024 ** 2)}`,
    `  GiB : ${dec(bytes / 1024 ** 3)}`,
    `  TiB : ${dec(bytes / 1024 ** 4)}`,
  ];
  return lines.join('\n');
}

export const converterTools: ToolDefinition[] = [
  {
    id: 'number-base-converter',
    name: 'Number Base Converter',
    category: 'converter',
    description: 'Convert integers across binary, octal, decimal, and hexadecimal bases.',
    keywords: ['number', 'base', 'binary', 'hex', 'octal', 'decimal'],
    sampleInput: '255',
    options: [
      {
        key: 'fromBase',
        label: 'Input base',
        type: 'select',
        defaultValue: '10',
        choices: [
          { label: 'Decimal (10)', value: '10' },
          { label: 'Hexadecimal (16)', value: '16' },
          { label: 'Binary (2)', value: '2' },
          { label: 'Octal (8)', value: '8' },
        ],
      },
    ],
    execute: (input, options) => {
      const raw = input.trim().replace(/^0x/i, '').replace(/^0b/i, '').replace(/^0o/i, '');
      if (!raw) return { output: '' };
      const base = Number(options.fromBase) || 10;
      const value = parseInt(raw, base);
      if (isNaN(value)) return { output: '', error: `Invalid base-${base} integer.` };
      const output = [
        `Decimal (10) : ${value.toString(10)}`,
        `Hex     (16) : 0x${value.toString(16).toUpperCase()}`,
        `Binary   (2) : ${value.toString(2)}`,
        `Octal    (8) : 0o${value.toString(8)}`,
      ].join('\n');
      return { output, statusMessage: `Converted from base ${base}` };
    },
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    category: 'converter',
    description: 'Convert CSS units (px/rem/em), temperature, length, and weight quickly.',
    keywords: ['unit', 'convert', 'px', 'rem', 'celsius', 'km', 'miles'],
    sampleInput: '16',
    options: [
      {
        key: 'mode',
        label: 'Conversion',
        type: 'select',
        defaultValue: 'px-rem',
        choices: [
          { label: 'CSS px → rem / em / pt', value: 'px-rem' },
          { label: 'Celsius ↔ Fahrenheit / Kelvin', value: 'temp' },
          { label: 'Kilometers ↔ Miles / Meters', value: 'length' },
          { label: 'Kilograms ↔ Pounds / Grams', value: 'weight' },
        ],
      },
      { key: 'rootPx', label: 'Base font (px)', type: 'number', defaultValue: 16, min: 8, max: 32 },
    ],
    execute: (input, options) => {
      const n = Number(input.trim());
      if (isNaN(n) || input.trim() === '') return { output: '', error: 'Enter a valid numeric value.' };
      const root = Number(options.rootPx) || 16;
      if (options.mode === 'temp') {
        const f = (n * 9) / 5 + 32;
        const k = n + 273.15;
        return {
          output: `${n} °C = ${f.toFixed(2)} °F = ${k.toFixed(2)} K`,
          statusMessage: 'Temperature converted',
        };
      }
      if (options.mode === 'length') {
        return {
          output: [
            `${n} km = ${(n * 0.621371).toFixed(4)} mi`,
            `${n} km = ${(n * 1000).toLocaleString()} m`,
            `${n} mi = ${(n / 0.621371).toFixed(4)} km`,
          ].join('\n'),
          statusMessage: 'Length converted',
        };
      }
      if (options.mode === 'weight') {
        return {
          output: [
            `${n} kg = ${(n * 2.20462).toFixed(4)} lb`,
            `${n} kg = ${(n * 1000).toLocaleString()} g`,
            `${n} lb = ${(n / 2.20462).toFixed(4)} kg`,
          ].join('\n'),
          statusMessage: 'Weight converted',
        };
      }
      return {
        output: [
          `${n} px  = ${(n / root).toFixed(4)} rem (base ${root}px)`,
          `${n} px  = ${(n / root).toFixed(4)} em`,
          `${n} px  = ${(n * 0.75).toFixed(2)} pt`,
          `${n} rem = ${(n * root).toFixed(2)} px`,
        ].join('\n'),
        statusMessage: `CSS conversion (root ${root}px)`,
      };
    },
  },
  {
    id: 'byte-converter',
    name: 'Byte Converter',
    category: 'converter',
    description: 'Convert data sizes between decimal SI units (KB, MB, GB) and binary IEC units (KiB, MiB, GiB).',
    keywords: ['byte', 'kb', 'mb', 'gb', 'kib', 'mib', 'size', 'storage'],
    sampleInput: '1048576',
    options: [
      {
        key: 'unit',
        label: 'Input unit',
        type: 'select',
        defaultValue: 'B',
        choices: [
          { label: 'Bytes (B)', value: 'B' },
          { label: 'KB (1000)', value: 'KB' },
          { label: 'MB (1000²)', value: 'MB' },
          { label: 'KiB (1024)', value: 'KiB' },
          { label: 'MiB (1024²)', value: 'MiB' },
          { label: 'GiB (1024³)', value: 'GiB' },
        ],
      },
    ],
    execute: (input, options) => {
      const n = Number(input.trim());
      if (isNaN(n) || n < 0 || input.trim() === '') return { output: '', error: 'Enter a non-negative number.' };
      const multipliers: Record<string, number> = {
        B: 1,
        KB: 1e3,
        MB: 1e6,
        KiB: 1024,
        MiB: 1024 ** 2,
        GiB: 1024 ** 3,
      };
      const bytes = n * (multipliers[String(options.unit)] || 1);
      return { output: formatBytesTable(bytes), statusMessage: `${n} ${options.unit} converted` };
    },
  },
  {
    id: 'date-calculator',
    name: 'Date Calculator',
    category: 'converter',
    description: 'Calculate the difference between two dates and add days to any starting date.',
    keywords: ['date', 'days', 'difference', 'duration', 'calendar'],
    inputLabel: 'Start Date (YYYY-MM-DD)',
    secondaryInputLabel: 'End Date (YYYY-MM-DD)',
    sampleInput: '2026-01-01',
    secondarySample: '2026-12-21',
    options: [{ key: 'addDays', label: 'Add days to start', type: 'number', defaultValue: 30, min: -3650, max: 3650 }],
    execute: (input, options, secondaryInput = '') => {
      const start = new Date(input.trim());
      const end = new Date((secondaryInput || '').trim() || Date.now());
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { output: '', error: 'Enter valid dates (e.g. 2026-12-21).' };
      }
      const days = differenceInCalendarDays(end, start);
      const hours = differenceInHours(end, start);
      const mins = differenceInMinutes(end, start);
      const shifted = addDays(start, Number(options.addDays) || 0);
      return {
        output: [
          `Calendar Days : ${days} day(s)`,
          `Hours         : ${hours.toLocaleString()} h`,
          `Minutes       : ${mins.toLocaleString()} min`,
          `Weeks         : ${(days / 7).toFixed(2)} wk`,
          `Start + ${options.addDays}d : ${format(shifted, 'yyyy-MM-dd (EEEE)')}`,
        ].join('\n'),
        statusMessage: `${Math.abs(days)} day(s) apart`,
      };
    },
  },
  {
    id: 'epoch-converter',
    name: 'Epoch Converter',
    category: 'converter',
    description: 'Convert multiple Unix epoch values at once into UTC, ISO 8601, and local formats.',
    keywords: ['epoch', 'unix', 'batch', 'time', 'utc'],
    sampleInput: `0\n1700000000\n1735689600\n${Math.floor(Date.now() / 1000)}`,
    execute: (input) => {
      const lines = input.split('\n').map((l) => l.trim()).filter(Boolean);
      const rows = lines.map((line) => {
        if (!/^-?\d+$/.test(line)) return `${line.padEnd(14)} → invalid epoch`;
        const ms = line.length > 11 ? Number(line) : Number(line) * 1000;
        const d = new Date(ms);
        return `${line.padEnd(14)} → ${d.toISOString()} (${d.toLocaleDateString()})`;
      });
      return { output: rows.join('\n'), statusMessage: `Converted ${lines.length} timestamp(s)` };
    },
  },
  {
    id: 'csv-viewer',
    name: 'CSV Viewer',
    category: 'converter',
    description: 'Inspect CSV data as a sortable, searchable table powered by Papa Parse.',
    keywords: ['csv', 'table', 'viewer', 'spreadsheet', 'sort'],
    language: 'csv',
    customView: 'csv-viewer',
    sampleInput: `id,service,region,latency_ms,status\n1,auth-api,ap-southeast-1,18,healthy\n2,billing-worker,us-east-1,42,healthy\n3,search-index,eu-central-1,29,degraded\n4,edge-cache,ap-southeast-1,9,healthy`,
    execute: (input) => ({
      output: input,
      statusMessage: 'Interactive CSV table loaded',
    }),
  },
  {
    id: 'xml-formatter',
    name: 'XML Formatter',
    category: 'converter',
    description: 'Pretty-print and indent XML documents cleanly in the browser.',
    keywords: ['xml', 'format', 'beautify', 'indent', 'rss'],
    language: 'xml',
    sampleInput: `<catalog><book id="1"><title>DevVault Handbook</title><year>2026</year></book></catalog>`,
    options: [
      {
        key: 'indent',
        label: 'Indent',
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
      return { output, statusMessage: 'Formatted XML' };
    },
  },
  {
    id: 'xml-validator',
    name: 'XML Validator',
    category: 'converter',
    description: 'Check XML well-formedness using the native DOMParser and inspect element counts.',
    keywords: ['xml', 'validate', 'parse', 'lint', 'syntax'],
    language: 'xml',
    sampleInput: `<?xml version="1.0" encoding="UTF-8"?>\n<config>\n  <app name="DevVault" version="1.0" />\n  <offline>true</offline>\n</config>`,
    execute: (input) => {
      if (!input.trim()) return { output: '' };
      if (typeof DOMParser === 'undefined') {
        const balanced = (input.match(/<[^/!?][^>]*[^/]>/g) || []).length === (input.match(/<\/[^>]+>/g) || []).length;
        return {
          output: balanced ? 'Basic tag balance check passed.' : 'Tag mismatch detected.',
          statusMessage: balanced ? 'Likely well-formed' : 'Possible mismatch',
        };
      }
      const doc = new DOMParser().parseFromString(input, 'application/xml');
      const parserError = doc.querySelector('parsererror');
      if (parserError) {
        return { output: parserError.textContent || 'Invalid XML', error: 'XML parsing failed.' };
      }
      const elements = doc.getElementsByTagName('*').length;
      return {
        output: `Valid XML\nRoot element : <${doc.documentElement.nodeName}>\nElements     : ${elements}`,
        statusMessage: `Valid XML · ${elements} element(s)`,
      };
    },
  },
];
