import type { APIRoute } from 'astro';
import { langs } from '../lib/i18n';
import { absolute, href, routes } from '../lib/routes';

export const GET: APIRoute = () => {
  const urls = routes.filter((r) => r.index).flatMap((r) => {
    const id = 'id' in r.key ? r.key.id : undefined;
    const at = (lang: (typeof langs)[number]) => absolute(href(lang, r.key.view, id));
    const alternates = [...langs.map((l) => [l, at(l)]), ['x-default', at('en')]]
      .map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('');
    return langs.map((l) => `<url><loc>${at(l)}</loc>${alternates}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
