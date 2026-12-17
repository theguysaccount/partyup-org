import { LOCALE_CODES, buildHreflangMap } from '@/lib/locales';
import { FEC_VERIFIED_DATE } from '@/data/fec-rules';

export const revalidate = false;

export async function GET() {
  const alts = buildHreflangMap();
  const altXml = Object.entries(alts)
    .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`)
    .join('\n');

  const locs = ['https://partyup.org/', ...LOCALE_CODES.map((c) => `https://partyup.org/lang/${c}`)];
  const entries = locs
    .map(
      (loc, idx) =>
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${FEC_VERIFIED_DATE}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${idx === 0 ? '1.0' : '0.85'}</priority>\n${altXml}\n  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
