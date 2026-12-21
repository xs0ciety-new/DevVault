function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function shaDigest(
  algorithm: 'SHA-256' | 'SHA-384' | 'SHA-512',
  text: string
): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest(algorithm, data);
  return toHex(hash);
}

export async function hmacSign(
  algorithm: 'SHA-256' | 'SHA-384' | 'SHA-512',
  secret: string,
  message: string,
  encoding: 'hex' | 'base64' = 'hex'
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: algorithm },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  if (encoding === 'base64') {
    const bytes = new Uint8Array(signature);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  }
  return toHex(signature);
}

export function generateSecureRandomString(
  length: number,
  charset: string
): string {
  if (!charset.length) return '';
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[values[i] % charset.length];
  }
  return result;
}

export function generateSecureToken(
  byteLength: number,
  format: 'hex' | 'base64url' | 'alphanumeric'
): string {
  if (format === 'alphanumeric') {
    return generateSecureRandomString(
      byteLength,
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    );
  }
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  if (format === 'hex') {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
