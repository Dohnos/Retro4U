import type { APIRoute } from 'astro';
import { absolute, asset } from '../lib/routes';

// Crawling stays allowed in the demo so that search engines can read the noindex tag.
export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absolute(asset('sitemap.xml'))}\n`);
