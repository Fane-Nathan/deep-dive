/**
 * Markdown for AI agents, following acceptmarkdown.com: every page URL gives
 * HTML to browsers and Markdown to clients that ask for it with
 * `Accept: text/markdown`, and both answers carry `Vary: Accept` so caches
 * keep them apart. Unknown pages answer agents with a Markdown 404, and a
 * client that accepts neither format gets 406 Not Acceptable.
 *
 * Vercel runs this before its cache, only on the paths in `config.matcher`;
 * scripts, images, PDFs and the other static files never reach it. The
 * Markdown itself lives in agent/site.ts.
 */
import Negotiator from 'negotiator';
import { next } from '@vercel/functions/middleware';
import { NOT_FOUND_MARKDOWN, PAGES, type Page } from './agent/site';

export const config = {
  // Paths without a file extension (the pages, and unknown paths that will
  // 404), plus the Markdown twins such as /about.md.
  matcher: ['/((?!.*\\.).*)', '/(.*\\.md)'],
};

// HTML first: it is what a client gets when its Accept header does not
// prefer one over the other, such as `*/*` or no header at all.
const TYPES = ['text/html', 'text/markdown'];

export default function middleware(request: Request): Response {
  try {
    return respond(request);
  } catch {
    // Agent support must never take the site down: serve the page as usual.
    return next();
  }
}

function respond(request: Request): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const path = new URL(request.url).pathname;

  // A Markdown twin (/index.md, /about.md) is always Markdown.
  if (path.endsWith('.md')) {
    const page = PAGES.find((p) => p.markdownPath === path);
    return markdown(request, page ? page.markdown : NOT_FOUND_MARKDOWN, page ? 200 : 404, false);
  }

  const page = PAGES.find((p) => p.path === withoutTrailingSlash(path));
  const type = negotiate(request.headers.get('accept'));
  if (type === 'text/markdown') {
    return markdown(request, page ? page.markdown : NOT_FOUND_MARKDOWN, page ? 200 : 404, true);
  }
  if (type === 'text/html' || !page) {
    // The static page, or Vercel's usual 404 page for an unknown path.
    return next({ headers: page ? { Vary: 'Accept', Link: links(page) } : { Vary: 'Accept' } });
  }
  return notAcceptable(request);
}

/**
 * The type to serve, ranked by q-value, then specificity, then header order
 * (the `negotiator` library, which Express uses). Undefined means 406.
 */
function negotiate(accept: string | null): string | undefined {
  // No Accept header, or an empty one, means no constraint.
  const header = accept && accept.trim() ? accept : '*/*';
  const negotiator = new Negotiator({ headers: { accept: header } });
  const type = negotiator.mediaType(TYPES);
  if (type) return type;
  // A header that only rules types out, such as `text/markdown;q=0`, means
  // "anything but these": serve whichever type it does not exclude.
  if (negotiator.mediaTypes().length === 0) return TYPES.find((t) => !excluded(header, t));
  return undefined;
}

/** True when the header gives `type`, its subtype wildcard or the full wildcard a q of 0. */
function excluded(header: string, type: string): boolean {
  const ranges = [type, `${type.split('/')[0]}/*`, '*/*'];
  return header.split(',').some((entry) => {
    const [range, ...params] = entry.trim().toLowerCase().split(';');
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    return q !== undefined && Number(q.slice(2)) === 0 && ranges.includes(range.trim());
  });
}

function withoutTrailingSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/** Link header pointing agents to the Markdown twin and to llms.txt. */
function links(page: Page): string {
  return `<${page.markdownPath}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"`;
}

function markdown(request: Request, body: string, status: number, negotiated: boolean): Response {
  const headers = new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
  });
  if (negotiated) headers.set('Vary', 'Accept');
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}

function notAcceptable(request: Request): Response {
  const asked = (request.headers.get('accept') ?? '').slice(0, 200);
  const body = `406 Not Acceptable\n\nThis page is available as:\n- text/html\n- text/markdown\n\nYou asked for: ${asked}\n`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: 406,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      Vary: 'Accept',
    },
  });
}
