/**
 * lib/reviews.js  —  SERVER-SIDE ONLY (pages/api/*, getStaticProps, getServerSideProps)
 *
 * Customer reviews stored in Supabase (table `reviews`, see supabase/reviews.sql),
 * using the same project and server key as orders (lib/orders.js).
 *
 * Flow: a customer submits on /reviews → row saved as `pending` → staff approve
 * or reject on /admin/reviews → only `approved` rows are shown on /reviews.
 * Nothing is published without a person approving it, and nothing here is ever
 * written by the site itself: every review comes from a customer submission.
 */

import { supabase, isOrdersDbConfigured } from '@/lib/orders';
import PickleData from '@/data/pickles.json';
import PodiData   from '@/data/podi.json';
import SnacksData from '@/data/snacks.json';
import SweetsData from '@/data/sweets.json';

export const isReviewsDbConfigured = isOrdersDbConfigured;

import { REVIEW_LIMITS } from '@/lib/reviewRules';
export { REVIEW_LIMITS };

/** Products a review can be about: [{ type, name, group }] in menu order. */
export const REVIEW_PRODUCTS = [
  ['Pickles', PickleData], ['Podi', PodiData], ['Snacks', SnacksData], ['Sweets', SweetsData],
].flatMap(([group, list]) =>
  [...list]
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((p) => ({ type: p.type, name: (p.displayName || p.name).trim(), group })),
);
const PRODUCT_BY_TYPE = new Map(REVIEW_PRODUCTS.map((p) => [p.type, p]));

const str = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const text = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '');

/** Validates a submission from the /reviews form. Returns { review } or { error }. */
export function cleanReview(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'Missing review.' };
  const rating = Number(raw.rating);
  const review = {
    name : str(raw.name, REVIEW_LIMITS.name),
    city : str(raw.city, REVIEW_LIMITS.city) || null,
    body : text(raw.body, REVIEW_LIMITS.body),
    // strip spaces/+ first, then drop a leading 91 or 0: "+91 98765 43210" → "9876543210"
    phone: (typeof raw.phone === 'string' ? raw.phone.slice(0, 30) : '').replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '') || null,
    rating,
  };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Please choose a star rating.' };
  if (review.name.length < 2) return { error: 'Please enter your name.' };
  if (review.body.length < REVIEW_LIMITS.bodyMin) return { error: 'Please write a few words about your order.' };
  if (review.phone && !/^\d{10}$/.test(review.phone)) return { error: 'Phone number should be 10 digits.' };
  if (raw.consent !== true) return { error: 'Please tick the box to let us show your review.' };

  const product = raw.productType ? PRODUCT_BY_TYPE.get(String(raw.productType)) : null;
  if (raw.productType && !product) return { error: 'Unknown product.' };
  review.product_type = product?.type || null;
  review.product_name = product?.name || null;
  return { review };
}

/** True when the phone number has at least one saved order (COD or paid). */
export async function phoneHasOrder(phone) {
  if (!phone) return false;
  const rows = await supabase(
    `orders?select=id&phone=eq.${encodeURIComponent(phone)}&payment_status=in.(cod,paid)&limit=1`,
  );
  return Array.isArray(rows) && rows.length > 0;
}

export async function insertReview(review, { verifiedOrder = false } = {}) {
  return supabase('reviews', {
    method: 'POST',
    prefer: 'return=minimal',
    body  : { ...review, status: 'pending', verified_order: verifiedOrder },
  });
}

/** Public fields only: never send phone numbers to the browser on /reviews. */
const PUBLIC_FIELDS = 'id,created_at,name,city,product_type,product_name,rating,body,verified_order';

export async function listApprovedReviews({ limit = 200 } = {}) {
  return supabase(`reviews?select=${PUBLIC_FIELDS}&status=eq.approved&order=created_at.desc&limit=${limit}`);
}

export async function listReviewsForAdmin({ limit = 300 } = {}) {
  return supabase(`reviews?select=*&order=created_at.desc&limit=${limit}`);
}

export async function setReviewStatus(id, status) {
  if (!['approved', 'rejected', 'pending'].includes(status)) throw new Error(`Bad status ${status}`);
  return supabase(`reviews?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body  : { status, reviewed_at: status === 'pending' ? null : new Date().toISOString() },
  });
}

export async function deleteReview(id) {
  return supabase(`reviews?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', prefer: 'return=minimal' });
}
