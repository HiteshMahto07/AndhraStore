/**
 * POST /api/reviews  { rating, name, city?, productType?, body, phone?, consent, website }
 *
 * Saves a customer review as `pending`. It only appears on /reviews after
 * staff approve it on /admin/reviews. `website` is a honeypot field: real
 * visitors never see it, so a filled value means a bot (we reply OK and drop it).
 */

import { cleanReview, insertReview, phoneHasOrder, isReviewsDbConfigured } from '@/lib/reviews';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 'no-store');

  if (typeof req.body?.website === 'string' && req.body.website.trim()) return res.status(200).json({ ok: true });

  const { review, error } = cleanReview(req.body);
  if (error) return res.status(400).json({ error });

  if (!isReviewsDbConfigured()) {
    console.error('[reviews] not saved: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing');
    return res.status(503).json({ error: 'Reviews are not open yet. Please message us on WhatsApp instead.' });
  }

  try {
    let verifiedOrder = false;
    try {
      verifiedOrder = await phoneHasOrder(review.phone);
    } catch (err) {
      console.error('[reviews] order lookup failed', err.message); // still save the review, unverified
    }
    await insertReview(review, { verifiedOrder });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[reviews] save failed', err.message);
    return res.status(500).json({ error: 'Sorry, we could not save your review. Please try again in a minute.' });
  }
}
