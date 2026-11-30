import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

/**
 * Fetching a link an admin pasted, from the server. A server that fetches any address it is given can be
 * pointed at its own network (localhost, a cloud metadata address, an office printer), so every hop is
 * checked first: http(s) only, the default ports only, no credentials in the address, and every address
 * the name resolves to must be a public one.
 */

const MAX_REDIRECTS = 4;
const DEFAULT_TIMEOUT_MS = 8000;

export class FetchRefused extends Error {}

function isPrivateV4(ip: string): boolean {
  const [a, b] = ip.split('.').map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

export function isPrivateAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateV4(ip);
  if (version === 6) {
    const lower = ip.toLowerCase();
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
    if (mapped) return isPrivateV4(mapped[1]);
    return (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe8') ||
      lower.startsWith('fe9') ||
      lower.startsWith('fea') ||
      lower.startsWith('feb')
    );
  }
  return true;
}

export async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new FetchRefused('Not a valid link');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new FetchRefused('Only http(s) links are allowed');
  }
  if (url.username || url.password)
    throw new FetchRefused('Links with credentials are not allowed');
  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new FetchRefused('Only the standard web ports are allowed');
  }

  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new FetchRefused('This address is not public');
  }
  return url;
}

type Options = {
  accept: string;
  maxBytes: number;
  timeoutMs?: number;
  /** Checked against the response's content-type, e.g. /xml|rss/ or /^image\//. */
  contentType: RegExp;
};

export type Fetched = { body: Uint8Array; contentType: string; url: string };

/** GET with a size limit, a timeout, redirects followed by hand and every hop checked. */
export async function safeFetch(raw: string, options: Options): Promise<Fetched> {
  const signal = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  let current = raw;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const url = await assertPublicUrl(current);
    const response = await fetch(url, {
      redirect: 'manual',
      signal,
      cache: 'no-store',
      headers: { Accept: options.accept, 'User-Agent': 'portfolio-podcast-import/1.0' },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new FetchRefused('Redirect without a target');
      current = new URL(location, url).toString();
      continue;
    }

    if (!response.ok) throw new FetchRefused(`The server answered ${response.status}`);

    const contentType = response.headers.get('content-type') ?? '';
    if (!options.contentType.test(contentType)) {
      throw new FetchRefused('This link does not point to the expected kind of file');
    }

    const length = Number(response.headers.get('content-length') ?? 0);
    if (length > options.maxBytes) throw new FetchRefused('The file is too large');

    const reader = response.body?.getReader();
    if (!reader) throw new FetchRefused('Empty answer');
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > options.maxBytes) {
        await reader.cancel();
        throw new FetchRefused('The file is too large');
      }
      chunks.push(value);
    }

    const body = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { body, contentType, url: url.toString() };
  }

  throw new FetchRefused('Too many redirects');
}
