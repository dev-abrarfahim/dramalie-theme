/**
 * Sitemap Generator for DramaIlie
 *
 * Fetches show data from the API and generates XML sitemap files.
 * Run with: npm run sitemap
 *
 * Outputs to public/:
 *   sitemap.xml         - sitemap index
 *   sitemap-static.xml  - static/category pages
 *   sitemap-shows.xml   - all individual show pages
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const SITE_URL = process.env.VITE_SITE_URL || 'https://dramailie.com';
const API_BASE = 'https://drama-api-ivory.vercel.app';
const TODAY = new Date().toISOString().split('T')[0];

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed: ${url} (${res.status})`);
  const json = await res.json();
  return json.data;
}

function xmlUrl(loc, { changefreq = 'weekly', priority = '0.8', lastmod = TODAY } = {}) {
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function wrapUrlset(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

async function collectShowIds() {
  const ids = new Set();

  const addFromList = (items) => {
    (items || []).forEach(item => {
      const id = item.id || item.episodeId?.replace(/-episode-\d+$/, '');
      if (id) ids.add(id);
    });
  };

  console.log('Fetching home data...');
  try {
    const home = await fetchJson(`${API_BASE}/api/home`);
    addFromList(home.popular);
    addFromList(home.ongoing);
    addFromList(home.recent_categorized?.drama);
    addFromList(home.recent_categorized?.movies);
    addFromList(home.recent_categorized?.kshow);
  } catch (e) {
    console.warn('Home fetch failed:', e.message);
  }

  const pageSources = [
    { url: `${API_BASE}/api/most-popular`, pages: 5 },
    { url: `${API_BASE}/api/popular-ongoing-drama`, pages: 5 },
    { url: `${API_BASE}/api/recently-added`, pages: 5, isEpisode: true },
  ];

  for (const source of pageSources) {
    for (let page = 1; page <= source.pages; page++) {
      try {
        console.log(`Fetching ${source.url}?page=${page}...`);
        const items = await fetchJson(`${source.url}?page=${page}`);
        if (!items || items.length === 0) break;
        if (source.isEpisode) {
          addFromList(items.map(ep => ({ id: ep.episodeId?.replace(/-episode-\d+$/, '') })));
        } else {
          addFromList(items);
        }
      } catch (e) {
        console.warn(`Page fetch failed (${source.url} p${page}):`, e.message);
        break;
      }
    }
  }

  return [...ids].filter(Boolean);
}

async function generateSitemap() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const showIds = await collectShowIds();
  console.log(`Collected ${showIds.length} unique show IDs`);

  const showEntries = showIds.map(id =>
    xmlUrl(`${SITE_URL}/show/${id}`, { changefreq: 'weekly', priority: '0.8' })
  );

  fs.writeFileSync(
    path.join(PUBLIC_DIR, 'sitemap-shows.xml'),
    wrapUrlset(showEntries)
  );
  console.log(`Written sitemap-shows.xml (${showEntries.length} URLs)`);

  const staticEntries = [
    xmlUrl(`${SITE_URL}/`, { changefreq: 'daily', priority: '1.0' }),
    xmlUrl(`${SITE_URL}/most-popular`, { changefreq: 'daily', priority: '0.9' }),
    xmlUrl(`${SITE_URL}/popular-ongoing`, { changefreq: 'daily', priority: '0.9' }),
    xmlUrl(`${SITE_URL}/recently-added`, { changefreq: 'hourly', priority: '0.9' }),
    ...['romance', 'action', 'comedy', 'thriller', 'fantasy', 'drama', 'mystery', 'historical', 'horror', 'sports'].map(g =>
      xmlUrl(`${SITE_URL}/genre/${g}`, { changefreq: 'weekly', priority: '0.7' })
    ),
    ...['korea', 'china', 'japan', 'taiwan', 'thailand', 'hong-kong', 'philippines'].map(c =>
      xmlUrl(`${SITE_URL}/country/${c}`, { changefreq: 'weekly', priority: '0.7' })
    ),
  ];

  fs.writeFileSync(
    path.join(PUBLIC_DIR, 'sitemap-static.xml'),
    wrapUrlset(staticEntries)
  );
  console.log(`Written sitemap-static.xml (${staticEntries.length} URLs)`);

  const index = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap-static.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-shows.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
</sitemapindex>
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), index);
  console.log('Written sitemap.xml (index)');
  console.log('\nSitemap generation complete!');
}

generateSitemap().catch(err => {
  console.error('Sitemap generation failed:', err);
  process.exit(1);
});
