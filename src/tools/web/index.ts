import type { ToolDefinition } from '../../types';

export const webTools: ToolDefinition[] = [
  {
    id: 'html-preview',
    name: 'HTML Preview',
    category: 'web',
    description: 'Preview HTML and CSS safely inside a strictly sandboxed iframe.',
    keywords: ['html', 'preview', 'iframe', 'sandbox', 'render'],
    language: 'html',
    customView: 'html-preview',
    sampleInput: `<style>\n  body { margin: 0; font-family: system-ui, sans-serif; background: #10110F; color: #F4F5EF; display: grid; place-items: center; min-height: 100vh; }\n  .box { border: 2px solid #C6FF4D; padding: 24px 32px; background: #20231D; box-shadow: 4px 4px 0 #000; }\n  h1 { margin: 0 0 8px; font-size: 24px; color: #C6FF4D; }\n  p { margin: 0; color: #92968B; }\n</style>\n<div class="box">\n  <h1>Sandboxed Preview</h1>\n  <p>Scripts are disabled for safety.</p>\n</div>`,
    execute: (input) => ({
      output: input,
      statusMessage: 'Rendered in sandboxed iframe',
    }),
  },
  {
    id: 'css-gradient-generator',
    name: 'CSS Gradient Generator',
    category: 'web',
    description: 'Design linear and radial CSS gradients interactively and copy clean CSS declarations.',
    keywords: ['css', 'gradient', 'linear', 'radial', 'background'],
    language: 'css',
    customView: 'css-gradient',
    sampleInput: 'linear-gradient(135deg, #C6FF4D 0%, #20231D 100%)',
    execute: (input) => ({
      output: `background: ${input.trim()};`,
      statusMessage: 'CSS gradient ready',
    }),
  },
  {
    id: 'meta-tag-generator',
    name: 'Meta Tag Generator',
    category: 'web',
    description: 'Generate SEO, canonical, viewport, and robots meta tags from a concise key-value config.',
    keywords: ['meta', 'seo', 'tags', 'head', 'html'],
    language: 'html',
    sampleInput: `title: DevVault — Tools. Build. Simplify.\ndescription: Privacy-first developer utility suite running inside your browser.\nurl: https://devvault.app\nauthor: DevVault Team\nrobots: index, follow`,
    execute: (input) => {
      const map: Record<string, string> = {};
      for (const line of input.split('\n')) {
        const idx = line.indexOf(':');
        if (idx > 0) {
          map[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
        }
      }
      const tags = [
        `<meta charset="UTF-8" />`,
        `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
        map.title ? `<title>${map.title}</title>` : '',
        map.description ? `<meta name="description" content="${map.description}" />` : '',
        map.author ? `<meta name="author" content="${map.author}" />` : '',
        map.robots ? `<meta name="robots" content="${map.robots}" />` : '',
        map.url ? `<link rel="canonical" href="${map.url}" />` : '',
      ].filter(Boolean);
      return { output: tags.join('\n'), statusMessage: `Generated ${tags.length} tag(s)` };
    },
  },
  {
    id: 'robots-txt-generator',
    name: 'Robots.txt Generator',
    category: 'web',
    description: 'Build a valid robots.txt file with crawl allowances, disallow paths, and sitemap URL.',
    keywords: ['robots', 'seo', 'crawler', 'sitemap', 'txt'],
    sampleInput: `/admin/\n/api/\n/private/`,
    inputLabel: 'Disallowed paths (one per line)',
    options: [
      { key: 'userAgent', label: 'User-agent', type: 'text', defaultValue: '*' },
      { key: 'sitemap', label: 'Sitemap URL', type: 'text', defaultValue: 'https://devvault.app/sitemap.xml' },
      { key: 'allowAll', label: 'Allow /', type: 'toggle', defaultValue: true },
    ],
    execute: (input, options) => {
      const lines = [`User-agent: ${options.userAgent || '*'}`];
      if (options.allowAll) lines.push('Allow: /');
      for (const p of input.split('\n').map((s) => s.trim()).filter(Boolean)) {
        lines.push(`Disallow: ${p}`);
      }
      if (options.sitemap) {
        lines.push('', `Sitemap: ${options.sitemap}`);
      }
      return { output: lines.join('\n'), statusMessage: 'Generated robots.txt' };
    },
  },
  {
    id: 'sitemap-xml-generator',
    name: 'Sitemap XML Generator',
    category: 'web',
    description: 'Convert a list of URLs into a standards-compliant sitemap.xml document.',
    keywords: ['sitemap', 'xml', 'seo', 'urls', 'google'],
    language: 'xml',
    sampleInput: `https://devvault.app/\nhttps://devvault.app/explore\nhttps://devvault.app/playground\nhttps://devvault.app/about`,
    options: [
      {
        key: 'changefreq',
        label: 'Change freq',
        type: 'select',
        defaultValue: 'weekly',
        choices: [
          { label: 'daily', value: 'daily' },
          { label: 'weekly', value: 'weekly' },
          { label: 'monthly', value: 'monthly' },
        ],
      },
      { key: 'priority', label: 'Priority', type: 'text', defaultValue: '0.8' },
    ],
    execute: (input, options) => {
      const urls = input.split('\n').map((u) => u.trim()).filter(Boolean);
      const today = new Date().toISOString().slice(0, 10);
      const entries = urls
        .map(
          (loc) =>
            `  <url>\n    <loc>${loc.replace(/&/g, '&amp;')}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${options.changefreq}</changefreq>\n    <priority>${options.priority}</priority>\n  </url>`
        )
        .join('\n');
      const output = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
      return { output, statusMessage: `${urls.length} URL(s) included` };
    },
  },
  {
    id: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'web',
    description: 'Generate downloadable PNG QR codes locally using the qrcode library.',
    keywords: ['qr', 'qrcode', 'barcode', 'png', 'download'],
    customView: 'qr-code',
    sampleInput: 'https://devvault.app',
    execute: (input) => ({
      output: input,
      statusMessage: input.trim() ? 'QR code updated' : 'Enter text or URL',
    }),
  },
  {
    id: 'favicon-generator',
    name: 'Favicon Generator',
    category: 'web',
    description: 'Create crisp SVG monogram favicons with custom colors and download directly.',
    keywords: ['favicon', 'icon', 'svg', 'brand', 'logo'],
    customView: 'favicon-gen',
    sampleInput: 'DV',
    execute: (input) => ({
      output: input.slice(0, 2).toUpperCase(),
      statusMessage: 'Favicon SVG ready',
    }),
  },
  {
    id: 'open-graph-preview',
    name: 'Open Graph Preview',
    category: 'web',
    description: 'Preview how links appear on social cards and copy Open Graph + Twitter meta tags.',
    keywords: ['open graph', 'og', 'twitter', 'social', 'preview', 'meta'],
    customView: 'open-graph',
    sampleInput: `title: DevVault — Tools. Build. Simplify.\ndescription: 58 developer tools running locally in your browser.\nurl: https://devvault.app\nsiteName: DevVault`,
    execute: (input) => ({
      output: input,
      statusMessage: 'Live social card preview',
    }),
  },
  {
    id: 'user-agent-viewer',
    name: 'User Agent Viewer',
    category: 'web',
    description: 'Inspect your current browser user-agent string or parse any custom UA header.',
    keywords: ['user agent', 'ua', 'browser', 'os', 'device'],
    customView: 'user-agent',
    sampleInput:
      typeof navigator !== 'undefined'
        ? navigator.userAgent
        : 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36',
    execute: (input) => {
      const ua = input.trim();
      const os = /Windows/i.test(ua)
        ? 'Windows'
        : /Mac OS X/i.test(ua)
        ? 'macOS'
        : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad/i.test(ua)
        ? 'iOS'
        : /Linux/i.test(ua)
        ? 'Linux'
        : 'Unknown';
      const browser = /Edg\//i.test(ua)
        ? 'Edge'
        : /Chrome\//i.test(ua)
        ? 'Chrome'
        : /Firefox\//i.test(ua)
        ? 'Firefox'
        : /Safari\//i.test(ua)
        ? 'Safari'
        : 'Unknown';
      const device = /Mobile|Android|iPhone/i.test(ua) ? 'Mobile' : /iPad|Tablet/i.test(ua) ? 'Tablet' : 'Desktop';
      return {
        output: [`Browser : ${browser}`, `OS      : ${os}`, `Device  : ${device}`, `Raw UA  : ${ua}`].join('\n'),
        statusMessage: `${browser} on ${os} (${device})`,
      };
    },
  },
];
