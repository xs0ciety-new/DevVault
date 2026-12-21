# Security Policy & Architecture

DevVault runs 100% client-side with zero backend servers, zero databases, and zero secret environment variables.

## Mitigations Implemented

- **XSS Prevention**: React auto-escaping everywhere except Markdown Preview, which escapes raw HTML entities first and runs `DOMPurify.sanitize()` with forbidden tags (`script`, `iframe`, `object`, `embed`, `form`, `input`, `style`), forbidden event attributes, and strict `http/https/mailto` URI allowlisting.
- **Sandboxed HTML Preview**: `<iframe sandbox="" />` runs without `allow-scripts` or `allow-same-origin`, preventing parent DOM access or script execution.
- **Prototype Pollution & Depth Limits**: `src/services/validation.ts` strips `__proto__`, `constructor`, and `prototype` keys from parsed JSON and rejects nesting deeper than 32 levels.
- **Untrusted Storage & Import Validation**: LocalStorage preferences, favorites, recents, tabs, snippet imports, and settings backups are validated via Zod schemas and file-size/type checks before use.
- **Cryptography**: Uses native browser Web Crypto (`crypto.subtle.digest`, `crypto.subtle.importKey`/`sign`, `crypto.randomUUID`, `crypto.getRandomValues`).
- **CSP & HTTP Headers**: Configured in `vercel.json` and `public/_headers` with `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and production HSTS.
- **Zero Secrets in Bundle**: Never put API keys or tokens in `VITE_*` variables. See `.env.example`.

## Known Limitations

- Client-side storage (`localStorage` / `IndexedDB`) is readable by anyone with physical access to the browser profile or browser extensions granted page permissions. Do not store production credentials or private keys in Snippets or History.
- ReDoS protection currently relies on input length caps and execution boundaries; extreme pathological regexes can still temporarily stall the main thread until completed.
- Automated Playwright E2E and live Lighthouse audits should be executed against the deployed HTTPS preview URL.
