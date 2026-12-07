/**
 * GET /google-merchant.xml  (rewritten here by next.config.mjs)
 *
 * Product feed for Google Merchant Center. Add it in Merchant Center →
 * Products → Add products → "Add products from a file" → "Enter a link to
 * your file", with a daily fetch. Built from data/*.json on each request (same
 * source as the product pages and the Meta feed) and CDN-cached for an hour.
 * Differences from the Meta feed: see buildGoogleMerchantItems() in lib/metaCatalog.js.
 */

import { buildGoogleMerchantXml } from '@/lib/metaCatalog';

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('X-Robots-Tag', 'noindex');
  return res.status(200).send(buildGoogleMerchantXml());
}
