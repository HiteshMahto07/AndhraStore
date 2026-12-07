/**
 * lib/shipping.js
 *
 * Shipping rules in one place: checkout totals, the /shipping-policy page and
 * the structured data Google reads all use these numbers. Kept free of catalog
 * imports so lib/schema.js (loaded in _app) can use it without pulling in
 * every product JSON.
 *
 * Dispatch and delivery times are the store's stated service levels
 * (confirmed by the owner, Dec 2026). Change them here, not in page copy.
 */

export const DELIVERY_THRESHOLD    = 999; // free delivery at or above this subtotal
export const DELIVERY_NUDGE_AT     = 500; // show "add more" progress nudge above this
export const DELIVERY_CHARGE_LOW   = 100; // charge when subtotal < DELIVERY_NUDGE_AT
export const DELIVERY_CHARGE_NUDGE = 60;  // charge when subtotal >= DELIVERY_NUDGE_AT but < DELIVERY_THRESHOLD
export const COD_CHARGE            = 99;  // flat charge, applies only when payment method is COD

export const DISPATCH_DAYS = { min: 1, max: 2 }; // order confirmed → handed to courier
export const DELIVERY_DAYS = { min: 3, max: 7 }; // courier transit to the customer

export function calcDelivery(subtotal) {
  if (subtotal >= DELIVERY_THRESHOLD) return 0;
  if (subtotal >= DELIVERY_NUDGE_AT)  return DELIVERY_CHARGE_NUDGE;
  return DELIVERY_CHARGE_LOW;
}
