/**
 * POST /api/admin/reviews  { id, action: 'approve' | 'reject' | 'pending' | 'delete' }
 *
 * Staff only (admin session cookie). After a change, /reviews is rebuilt
 * so approved reviews show up (and removed ones disappear) straight away.
 */

import { isAdminRequest } from '@/lib/adminAuth';
import { setReviewStatus, deleteReview } from '@/lib/reviews';

const STATUS_FOR = { approve: 'approved', reject: 'rejected', pending: 'pending' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 'no-store');
  if (!isAdminRequest(req)) return res.status(401).json({ error: 'Not logged in' });

  const { id, action } = req.body || {};
  if (typeof id !== 'string' || !UUID.test(id)) return res.status(400).json({ error: 'Bad review id' });
  if (action !== 'delete' && !STATUS_FOR[action]) return res.status(400).json({ error: 'Bad action' });

  try {
    if (action === 'delete') await deleteReview(id);
    else await setReviewStatus(id, STATUS_FOR[action]);
  } catch (err) {
    console.error('[admin/reviews] update failed', err.message);
    return res.status(500).json({ error: 'Could not update the review. Try again.' });
  }

  let revalidated = true;
  try {
    await res.revalidate('/reviews');
  } catch (err) {
    revalidated = false; // page still refreshes on its own within 10 minutes
    console.error('[admin/reviews] revalidate failed', err.message);
  }
  return res.status(200).json({ ok: true, revalidated });
}
