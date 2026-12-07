/**
 * /admin/reviews — approve or reject customer reviews (password protected).
 *
 * New reviews arrive as "pending" from the /reviews form. Only "approved"
 * ones are shown on the public page. Phone numbers stay private: they are
 * shown here only so staff can check who wrote a review.
 */

import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { isAdminRequest, isAdminConfigured } from '@/lib/adminAuth';
import { isOrdersDbConfigured, ordersDbKeyProblem } from '@/lib/orders';
import { listReviewsForAdmin } from '@/lib/reviews';

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
      })
    : null;

export async function getServerSideProps({ req, res }) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'private, no-store');

  if (!isAdminConfigured()) return { props: { setupError: 'ADMIN_PASSWORD is not set in the environment variables.' } };
  if (!isAdminRequest(req))  return { redirect: { destination: '/admin/login', permanent: false } };
  if (!isOrdersDbConfigured()) return { props: { setupError: 'Database is not connected: SUPABASE_URL and/or SUPABASE_SERVICE_ROLE_KEY are missing. See docs/ADMIN_ORDERS_SETUP.md.' } };
  const keyProblem = ordersDbKeyProblem();
  if (keyProblem) return { props: { setupError: `SUPABASE_SERVICE_ROLE_KEY is the wrong key: ${keyProblem}.` } };

  try {
    const rows = await listReviewsForAdmin();
    return { props: { reviews: rows.map((r) => ({ ...r, createdLabel: fmtDate(r.created_at) })) } };
  } catch (err) {
    console.error('[admin/reviews] load failed', err.message);
    const missing = /PGRST205|42P01|does not exist|Could not find the table/i.test(err.message);
    return {
      props: {
        loadError: missing
          ? 'The "reviews" table does not exist yet. Run supabase/reviews.sql in Supabase → SQL Editor.'
          : `Could not load reviews (${err.message.slice(0, 200)}).`,
      },
    };
  }
}

const TABS = [
  { key: 'pending',  label: 'Waiting' },
  { key: 'approved', label: 'Live on site' },
  { key: 'rejected', label: 'Rejected' },
];

function ReviewCard({ r, onAction, busy }) {
  const btn = 'rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-50';
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-amber-500" aria-label={`${r.rating} stars`}>
          {'★'.repeat(r.rating)}<span className="text-gray-300">{'★'.repeat(5 - r.rating)}</span>
        </span>
        <span className="text-xs text-gray-400">{r.createdLabel}</span>
      </div>
      <p className="mb-3 whitespace-pre-line text-sm text-gray-800">{r.body}</p>
      <dl className="mb-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs text-gray-600">
        <dt className="text-gray-400">Name</dt><dd>{r.name}{r.city ? ` · ${r.city}` : ''}</dd>
        <dt className="text-gray-400">Product</dt><dd>{r.product_name || 'Whole order'}</dd>
        <dt className="text-gray-400">Phone</dt>
        <dd>
          {r.phone ? <a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">+91 {r.phone}</a> : 'not given'}
          {r.verified_order
            ? <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 font-semibold text-green-800">matches an order</span>
            : r.phone && <span className="ml-2 text-gray-400">(no matching order)</span>}
        </dd>
      </dl>
      <div className="flex flex-wrap gap-2">
        {r.status !== 'approved' && (
          <button disabled={busy} onClick={() => onAction(r.id, 'approve')} className={`${btn} bg-green-600 text-white hover:bg-green-700`}>Approve</button>
        )}
        {r.status !== 'rejected' && (
          <button disabled={busy} onClick={() => onAction(r.id, 'reject')} className={`${btn} border border-gray-300 bg-white text-gray-700 hover:bg-gray-100`}>
            {r.status === 'approved' ? 'Take down' : 'Reject'}
          </button>
        )}
        {r.status === 'rejected' && (
          <button disabled={busy} onClick={() => { if (confirm('Delete this review for good?')) onAction(r.id, 'delete'); }}
            className={`${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`}>Delete</button>
        )}
      </div>
    </div>
  );
}

export default function AdminReviews({ reviews = [], setupError, loadError }) {
  const router = useRouter();
  const [tab, setTab] = useState('pending');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onAction(id, action) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) return router.replace('/admin/login');
      if (!res.ok) setError(data.error || 'Update failed.');
      await router.replace(router.asPath);
    } finally {
      setBusy(false);
    }
  }

  const shown = reviews.filter((r) => r.status === tab);

  return (
    <>
      <Head>
        <title>Reviews | Andhra Store admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className="min-h-screen bg-gray-50 px-4 py-6">
        <div className="mx-auto max-w-3xl">
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-gray-900">Reviews</h1>
            <div className="flex gap-2">
              <Link href="/admin" className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100">Orders</Link>
              <Link href="/reviews" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100">View page</Link>
            </div>
          </header>

          {(setupError || loadError) && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{setupError || loadError}</div>
          )}

          {!setupError && !loadError && (
            <>
              <div className="mb-4 flex gap-2">
                {TABS.map((t) => (
                  <button key={t.key} onClick={() => setTab(t.key)}
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${tab === t.key ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                    {t.label} ({reviews.filter((r) => r.status === t.key).length})
                  </button>
                ))}
              </div>
              <p className="mb-4 text-xs text-gray-500">
                Approve honest reviews, good or bad. Reject only spam, abuse, personal details or reviews unrelated to our products.
              </p>
              {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
              {shown.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">Nothing here.</p>
              ) : (
                <div className="space-y-3">{shown.map((r) => <ReviewCard key={r.id} r={r} onAction={onAction} busy={busy} />)}</div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
