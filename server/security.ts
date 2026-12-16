import dns from 'dns/promises';
import net from 'net';

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isPrivateOrReservedIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(p => Number.isNaN(p) || p < 0 || p > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrReservedIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('::ffff:')) {
    const v4 = normalized.slice(7);
    if (net.isIPv4(v4)) return isPrivateOrReservedIPv4(v4);
  }
  if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }
  return false;
}

export function isBlockedIpAddress(ip: string): boolean {
  if (net.isIPv4(ip)) return isPrivateOrReservedIPv4(ip);
  if (net.isIPv6(ip)) return isPrivateOrReservedIPv6(ip);
  return true;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
]);

export async function validatePublicHttpUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported.');
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!hostname || BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Access to local or internal network addresses is restricted.');
  }

  if (net.isIP(hostname)) {
    if (isBlockedIpAddress(hostname)) {
      throw new Error('Access to private or loopback IP addresses is restricted.');
    }
    return parsed;
  }

  try {
    const resolved = await dns.lookup(hostname, { all: true });
    if (!resolved || resolved.length === 0) {
      throw new Error('Unable to resolve target hostname.');
    }
    for (const entry of resolved) {
      if (isBlockedIpAddress(entry.address)) {
        throw new Error('Target hostname resolves to a restricted network address.');
      }
    }
  } catch (err: any) {
    if (err.message?.includes('restricted')) throw err;
    throw new Error(`DNS resolution failed for ${hostname}`);
  }

  return parsed;
}

export async function safeFetchPublicUrl(
  rawUrl: string,
  headers: Record<string, string>,
  maxRedirects = 5,
  options?: { method?: string; timeoutMs?: number; body?: string | Buffer }
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = rawUrl;
  const method = options?.method || 'GET';
  const timeoutMs = options?.timeoutMs ?? 12000;

  for (let i = 0; i <= maxRedirects; i++) {
    const validated = await validatePublicHttpUrl(currentUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const fetchInit: RequestInit = {
        method,
        headers,
        redirect: 'manual',
        signal: controller.signal,
      };
      if (options?.body !== undefined && method !== 'GET' && method !== 'HEAD') {
        fetchInit.body = options.body as BodyInit;
      }
      const response = await fetch(validated.toString(), fetchInit);

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          return { response, finalUrl: validated.toString() };
        }
        currentUrl = new URL(location, validated).toString();
        continue;
      }

      return { response, finalUrl: validated.toString() };
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error('Too many redirects while loading target URL.');
}

export function validateWsOrHttpEndpoint(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  const allowed = new Set(['ws:', 'wss:', 'http:', 'https:']);
  if (!allowed.has(parsed.protocol)) {
    throw new Error('Endpoint must use ws://, wss://, http://, or https://');
  }
  return parsed;
}
