/**
 * lib/metaCapi.js  —  SERVER-SIDE ONLY (import from pages/api/*)
 *
 * Sends the Purchase event to Meta's Conversions API (CAPI), alongside the
 * browser Pixel Purchase that GTM already fires. Both use the order id as the
 * event id (browser: eventID = transaction_id), so Meta keeps one and drops
 * the duplicate. The server copy still arrives when an ad blocker or a closed
 * tab stops the browser one.
 *
 * Env (Vercel → Settings → Environment Variables, server-only, never NEXT_PUBLIC_):
 *   META_CAPI_TOKEN        Events Manager → dataset → Settings → Generate access token
 *   META_PIXEL_ID          1465132761592051
 *   META_TEST_EVENT_CODE   optional; only while testing (Events Manager → Test events).
 *                          Remove it afterwards or events stay in the test view.
 *   META_GRAPH_VERSION     optional; defaults to GRAPH_VERSION below
 *
 * Rules:
 *   - Sends nothing without the visitor's marketing consent (same gate as the Pixel).
 *   - Never throws and never blocks an order: any failure is logged and ignored.
 *   - Personal data (email, phone, name, address) is SHA-256 hashed before sending.
 */

import crypto from 'crypto';
import { catalogId } from '@/lib/catalog';

const GRAPH_VERSION = 'v23.0';
const TIMEOUT_MS    = 3000;

const TOKEN      = process.env.META_CAPI_TOKEN;
const PIXEL_ID   = process.env.META_PIXEL_ID;
const TEST_CODE  = process.env.META_TEST_EVENT_CODE;
const VERSION    = process.env.META_GRAPH_VERSION || GRAPH_VERSION;

export function isMetaCapiConfigured() {
  return Boolean(TOKEN && PIXEL_ID);
}

// ─── Hashing (Meta's normalisation rules) ─────────────────────────────────────

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** Normalises then hashes; returns undefined for empty values so they are left out. */
function hashed(value, normalise = (v) => v) {
  if (typeof value !== 'string') return undefined;
  const n = normalise(value.trim().toLowerCase());
  return n ? sha256(n) : undefined;
}

const lettersOnly = (v) => v.replace(/[^a-z]/g, '');
const digitsOnly  = (v) => v.replace(/\D/g, '');

/** Indian 10-digit mobile → "91XXXXXXXXXX" (country code, digits only). */
function normalisePhone(v) {
  const d = digitsOnly(v);
  if (d.length === 10) return `91${d}`;
  if (d.length === 12 && d.startsWith('91')) return d;
  return d;
}

function buildUserData({ customer = {}, req, fbc }) {
  const [first, ...rest] = (customer.name || '').trim().split(/\s+/);
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) || req.socket?.remoteAddress;

  const ud = {
    em     : hashed(customer.email),
    ph     : hashed(customer.phone, normalisePhone),
    fn     : hashed(first, lettersOnly),
    ln     : hashed(rest.join(' '), lettersOnly),
    ct     : hashed(customer.city, lettersOnly),
    st     : hashed(customer.state, lettersOnly),
    zp     : hashed(customer.pincode, digitsOnly),
    country: hashed('in'),
    client_ip_address: ip || undefined,
    client_user_agent: req.headers['user-agent'] || undefined,
    fbp    : req.cookies?._fbp || undefined,
    fbc    : req.cookies?._fbc || (typeof fbc === 'string' && fbc.startsWith('fb.') ? fbc.slice(0, 500) : undefined),
  };
  // Meta wants hashed fields as arrays; drop empty keys.
  return Object.fromEntries(
    Object.entries(ud)
      .filter(([, v]) => v)
      .map(([k, v]) => (['client_ip_address', 'client_user_agent', 'fbp', 'fbc'].includes(k) ? [k, v] : [k, [v]]))
  );
}

/**
 * Reads the `meta` object the checkout page sends with the order:
 *   { consent: boolean, fbc: string|null, url: string }
 */
export function readMetaContext(body) {
  const m = body && typeof body.meta === 'object' && body.meta ? body.meta : {};
  return {
    consent: m.consent === true,
    fbc    : typeof m.fbc === 'string' ? m.fbc : null,
    url    : typeof m.url === 'string' ? m.url.slice(0, 500) : null,
  };
}

// ─── Purchase ─────────────────────────────────────────────────────────────────

/**
 * @param {object} p
 * @param {object} p.req        Next.js API request (headers + cookies)
 * @param {string} p.orderId    Must equal the browser Pixel's eventID (transaction_id)
 * @param {object} p.totals     calcServerTotals() result ({ lines, ... })
 * @param {number} p.value      Order value in INR, same as the browser event's value
 * @param {object} p.customer   cleanCustomer() result
 * @param {object} p.meta       readMetaContext() result
 * @param {string} p.paymentType 'cod' | 'razorpay'
 * @returns {Promise<{sent: boolean, reason?: string}>}  never rejects
 */
export async function sendPurchaseEvent({ req, orderId, totals, value, customer, meta, paymentType }) {
  if (!isMetaCapiConfigured()) return { sent: false, reason: 'not configured' };
  if (!meta?.consent)          return { sent: false, reason: 'no marketing consent' };

  const lines = totals?.lines || [];
  const event = {
    event_name      : 'Purchase',
    event_time      : Math.floor(Date.now() / 1000),
    event_id        : orderId,
    action_source   : 'website',
    event_source_url: meta.url || req.headers.referer || undefined,
    user_data       : buildUserData({ customer, req, fbc: meta.fbc }),
    custom_data     : {
      currency    : 'INR',
      value,
      order_id    : orderId,
      content_type: 'product',
      content_ids : [...new Set(lines.map((l) => catalogId(l.type, l.packaging)))],
      contents    : lines.map((l) => ({ id: catalogId(l.type, l.packaging), quantity: l.qty, item_price: l.unitPrice })),
      num_items   : lines.reduce((n, l) => n + l.qty, 0),
      payment_type: paymentType,
    },
  };

  // Token goes in the body, not the URL, so it never lands in request logs.
  const body = { data: [event], access_token: TOKEN, ...(TEST_CODE ? { test_event_code: TEST_CODE } : {}) };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${VERSION}/${PIXEL_ID}/events`,
      {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify(body),
        signal : AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!res.ok) {
      console.error('[meta-capi] Purchase rejected', orderId, res.status, (await res.text()).slice(0, 300));
      return { sent: false, reason: `http ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error('[meta-capi] Purchase failed', orderId, err.message);
    return { sent: false, reason: err.message };
  }
}
