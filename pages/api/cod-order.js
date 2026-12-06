/**
 * POST /api/cod-order
 *
 * Saves a Cash-on-Delivery order to the orders DB. Called fire-and-forget by
 * the checkout page while it opens WhatsApp, so it must never block or break
 * the customer's flow. The WhatsApp message still carries the full order.
 *
 * Also sends the Meta Conversions API Purchase (lib/metaCapi.js) when the
 * visitor gave marketing consent.
 *
 * Body: { orderId: "COD-<13 digits>-<4 chars>", cartItems, customer, meta? }
 * Totals are recalculated server-side; the browser's prices are ignored.
 */

import { validateCartItems, calcServerTotals, COD_CHARGE } from '@/lib/checkout';
import { insertOrder, cleanCustomer, attributionFromCookies, isOrdersDbConfigured } from '@/lib/orders';
import { sendPurchaseEvent, readMetaContext } from '@/lib/metaCapi';

const COD_ID = /^COD-\d{13}-[A-Z0-9]{4}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { orderId, cartItems, customer: rawCustomer } = req.body || {};

  if (typeof orderId !== 'string' || !COD_ID.test(orderId)) return res.status(400).json({ error: 'Invalid order id' });
  const cartError = validateCartItems(cartItems);
  if (cartError) return res.status(400).json({ error: cartError });
  const { customer, error } = cleanCustomer(rawCustomer);
  if (error) return res.status(400).json({ error });

  let totals;
  try {
    totals = calcServerTotals(cartItems);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  // Server-side copy of the browser Pixel Purchase (same event id = orderId).
  // Runs in parallel with the DB save; never fails the request.
  const metaSent = sendPurchaseEvent({
    req,
    orderId,
    totals,
    value      : totals.total + COD_CHARGE,
    customer,
    meta       : readMetaContext(req.body),
    paymentType: 'cod',
  });

  if (!isOrdersDbConfigured()) {
    console.error('[cod-order] save failed', orderId, 'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set on this deployment');
    await metaSent;
    return res.status(202).json({ saved: false });
  }

  try {
    await insertOrder({
      id           : orderId,
      paymentMethod: 'cod',
      paymentStatus: 'cod',
      customer,
      totals,
      codCharge    : COD_CHARGE,
      attribution  : attributionFromCookies(req.cookies),
    });
    await metaSent;
    return res.status(200).json({ saved: true });
  } catch (err) {
    console.error('[cod-order] save failed', orderId, err.message);
    await metaSent;
    return res.status(500).json({ saved: false });
  }
}
