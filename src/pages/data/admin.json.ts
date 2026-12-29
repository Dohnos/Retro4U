import type { APIRoute } from 'astro';
import { data } from '../../data/catalog';
import { originals } from '../../lib/images';

/** Everything the admin needs to start: the tables, photo addresses and the commit it was built from. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify({
    commit: process.env.GITHUB_SHA ?? null,
    repo: process.env.GITHUB_REPOSITORY ?? 'Dohnos/Retro4U',
    data,
    photos: originals(),
  }), { headers: { 'Content-Type': 'application/json' } });
