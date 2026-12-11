/**
 * Vite build step for the agent-readable site (content in agent/site.ts).
 *
 * - index.html gets a plain copy of the home page inside <div id="root">,
 *   for crawlers and browsers that run no JavaScript. With JavaScript on,
 *   CSS hides it and React replaces it on its first render, so visitors see
 *   the interactive page exactly as before.
 * - index.html also gets JSON-LD, a canonical URL, a link-preview image and
 *   links to its Markdown version and to llms.txt.
 * - The build output gains about.html, contact.html and privacy.html (served
 *   at /about, /contact and /privacy through `cleanUrls` in vercel.json),
 *   llms.txt, sitemap.xml and robots.txt.
 */
import { marked } from 'marked';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import {
  EMAIL,
  GITHUB,
  INSTAGRAM,
  KNOWS_ABOUT,
  LINKEDIN,
  LLMS_TXT,
  NAME,
  PAGES,
  SITE_TITLE,
  SITE_URL,
  SUMMARY,
  UPDATED,
  type Page,
} from './site';

const OG_IMAGE = '/og-image.png';

// The plain pages in the portfolio's colours: light text on deep water.
const CSS = `
.plain{box-sizing:border-box;max-width:44rem;margin:0 auto;padding:2.5rem 1.5rem 4rem;color:#cbd5e1;font:17px/1.7 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.plain nav{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase}
.plain nav a{color:#94a3b8;text-decoration:none}
.plain nav a:hover,.plain nav a[aria-current]{color:#fff}
.plain h1{margin:2.5rem 0 1.25rem;color:#fff;font-size:clamp(2.25rem,6vw,3.5rem);line-height:1.08;font-weight:800;letter-spacing:-.02em}
.plain h2{margin:2.75rem 0 .75rem;color:#fff;font-size:1.5rem;line-height:1.25;font-weight:700}
.plain h3{margin:1.75rem 0 .35rem;color:#e2e8f0;font-size:1.1rem;line-height:1.35;font-weight:700}
.plain p{margin:0 0 1rem}
.plain ul{margin:0 0 1rem;padding-left:1.25rem;list-style:disc}
.plain li{margin:.35rem 0}
.plain a{color:#5eead4;text-underline-offset:3px}
.plain a:hover{color:#fff}
.plain strong{color:#f1f5f9;font-weight:700}
.plain code{font:.9em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e2e8f0}
.plain footer{margin-top:3.5rem;padding-top:1.25rem;border-top:1px solid rgba(148,163,184,.25);color:#94a3b8;font-size:.85rem}
.plain footer a{color:#94a3b8}
`;
const BACKGROUND = 'html{min-height:100%;background:#082f49 linear-gradient(180deg,#0c4a6e,#082f49 40%,#020617)}';

export function agentSite(): Plugin {
  const home = PAGES[0];
  return {
    name: 'agent-site',
    transformIndexHtml(html) {
      const root = '<div id="root"></div>';
      if (!html.includes(root)) {
        throw new Error('agent-site: index.html needs an empty <div id="root"></div> to hold the plain copy');
      }
      const note = 'This is the plain version of the portfolio. The interactive version needs JavaScript and WebGL.';
      return {
        html: html.replace(root, `<div id="root">${plainPage(home, note)}</div>`),
        tags: [
          ...headTags(home),
          ...jsonLd().map((data): HtmlTagDescriptor => ({
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: data,
            injectTo: 'head',
          })),
          { tag: 'style', children: CSS + '#root>.plain{display:none}', injectTo: 'head' },
          { tag: 'noscript', children: [{ tag: 'style', children: `#root>.plain{display:block}${BACKGROUND}` }], injectTo: 'head' },
        ],
      };
    },
    generateBundle() {
      for (const page of PAGES.filter((p) => p !== home)) {
        this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}.html`, source: htmlDocument(page) });
      }
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: LLMS_TXT });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() });
    },
  };
}

function plainPage(page: Page, note?: string): string {
  const label = (p: Page) => (p.path === '/' ? 'Home' : p.path[1].toUpperCase() + p.path.slice(2));
  const nav = PAGES.map((p) => `<a href="${p.path}"${p === page ? ' aria-current="page"' : ''}>${label(p)}</a>`).join('');
  const footer = `<p>${note ? `${note} ` : ''}<a href="/llms.txt">llms.txt</a> · <a href="/sitemap.xml">Sitemap</a></p>`;
  const main = marked.parse(page.markdown, { async: false }) as string;
  return `<div class="plain"><nav aria-label="Site">${nav}</nav><main>${main}</main><footer>${footer}</footer></div>`;
}

/** Head tags every page shares: canonical URL, Markdown links and link previews. */
function headTags(page: Page): HtmlTagDescriptor[] {
  const pageUrl = SITE_URL + page.path;
  const link = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'link', attrs, injectTo: 'head' });
  const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });
  return [
    link({ rel: 'canonical', href: pageUrl }),
    link({ rel: 'alternate', type: 'text/markdown', href: page.markdownPath }),
    link({ rel: 'describedby', href: '/llms.txt' }),
    meta({ property: 'og:url', content: pageUrl }),
    meta({ property: 'og:site_name', content: NAME }),
    meta({ property: 'og:image', content: SITE_URL + OG_IMAGE }),
    meta({ property: 'og:image:type', content: 'image/png' }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ property: 'og:image:alt', content: `${NAME}: machine learning portfolio` }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
  ];
}

/** JSON-LD for the home page: who the site is about, and the site itself. */
function jsonLd(): string[] {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: NAME,
    alternateName: 'Felix Nathaniel',
    url: `${SITE_URL}/`,
    description: SUMMARY,
    email: EMAIL,
    affiliation: { '@type': 'CollegeOrUniversity', name: 'BINUS University', url: 'https://binus.ac.id/' },
    knowsAbout: KNOWS_ABOUT,
    sameAs: [GITHUB, LINKEDIN, INSTAGRAM],
    contactPoint: { '@type': 'ContactPoint', contactType: 'general enquiries', email: EMAIL, url: `${SITE_URL}/contact` },
  };
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_TITLE,
    description: SUMMARY,
    inLanguage: 'en',
    dateModified: UPDATED,
    author: { '@id': `${SITE_URL}/#person` },
    publisher: { '@id': `${SITE_URL}/#person` },
  };
  // `<` escaped so the text can never close its <script> element.
  return [person, website].map((data) => JSON.stringify(data).replace(/</g, '\\u003c'));
}

function htmlDocument(page: Page): string {
  const head = [
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    '<meta name="theme-color" content="#082f49" />',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    '<meta property="og:type" content="website" />',
    ...headTags(page).map(renderTag),
    `<style>${CSS}body{margin:0}${BACKGROUND}</style>`,
  ];
  return `<!doctype html>
<html lang="en">
  <head>
    ${head.join('\n    ')}
  </head>
  <body>
    ${plainPage(page)}
  </body>
</html>
`;
}

function renderTag({ tag, attrs = {} }: HtmlTagDescriptor): string {
  const rendered = Object.entries(attrs)
    .map(([key, value]) => `${key}="${escapeHtml(String(value))}"`)
    .join(' ');
  return `<${tag} ${rendered} />`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sitemap(): string {
  const urls = PAGES.map((p) => `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${UPDATED}</lastmod>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function robots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}
