import { useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Star, MessageSquareHeart, PackageCheck, CheckCircle2 } from 'lucide-react';
import { SITE_URL } from '@/lib/seo';
import { REVIEW_LIMITS } from '@/lib/reviewRules';
import { REVIEW_PRODUCTS, listApprovedReviews, isReviewsDbConfigured } from '@/lib/reviews';

/*
 * Every review on this page was submitted by a customer through the form below
 * and approved by staff on /admin/reviews. Nothing is seeded or written by us.
 *
 * No AggregateRating / Review structured data here on purpose: Google does not
 * show stars for reviews a business hosts about itself (Organization /
 * LocalBusiness), and product-level ratings should only go on product pages
 * once each product has enough real reviews.
 */

const pageTitle = 'Customer Reviews | Andhra Store';
const pageDesc  = 'Reviews of Andhra Store pickles, podi, snacks and sweets, written by our customers. Ordered from us? Tell us how it went.';
const pageUrl   = `${SITE_URL}/reviews`;

export async function getStaticProps() {
  const products = REVIEW_PRODUCTS;
  if (!isReviewsDbConfigured()) return { props: { reviews: [], products }, revalidate: 600 };
  try {
    const rows = await listApprovedReviews();
    const reviews = (rows || []).map((r) => ({
      ...r,
      dateLabel: new Date(r.created_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'long', year: 'numeric' }),
    }));
    return { props: { reviews, products }, revalidate: 600 };
  } catch (err) {
    console.error('[reviews page] load failed', err.message);
    return { props: { reviews: [], products }, revalidate: 60 };
  }
}

function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size} aria-hidden="true"
          className={s <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
      ))}
    </span>
  );
}

function ReviewCard({ r }) {
  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <Stars value={r.rating} />
        <span className="text-xs text-gray-400">{r.dateLabel}</span>
      </div>
      <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{r.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className="font-semibold text-gray-800">{r.name}</span>
        {r.city && <span className="text-gray-500">{r.city}</span>}
        {r.product_name && <span className="text-olive-700">on {r.product_name}</span>}
        {r.verified_order && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 font-medium text-green-700">
            <PackageCheck size={12} aria-hidden="true" /> Ordered from us
          </span>
        )}
      </div>
    </article>
  );
}

const EMPTY = { rating: 0, name: '', city: '', productType: '', body: '', phone: '', consent: false, website: '' };

function ReviewForm({ products }) {
  const [f, setF] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [state, setState] = useState({ status: 'idle', error: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!f.rating) return setState({ status: 'idle', error: 'Please choose a star rating.' });
    setState({ status: 'sending', error: '' });
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ status: 'idle', error: data.error || 'Something went wrong. Please try again.' });
      setState({ status: 'sent', error: '' });
      setF(EMPTY);
    } catch {
      setState({ status: 'idle', error: 'Could not reach the server. Check your connection and try again.' });
    }
  }

  if (state.status === 'sent') {
    return (
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-8 text-center">
        <CheckCircle2 size={40} className="mx-auto text-green-600 mb-3" aria-hidden="true" />
        <h3 className="text-lg font-heading font-bold text-gray-900 mb-1">Thank you!</h3>
        <p className="text-sm text-gray-600">We read every review before it goes up. Yours will appear here once we have.</p>
        <button type="button" onClick={() => setState({ status: 'idle', error: '' })}
          className="mt-5 text-sm font-semibold text-olive-700 underline">Write another review</button>
      </div>
    );
  }

  const groups = [...new Set(products.map((p) => p.group))];
  const input = 'w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-olive-500 focus:outline-none focus:ring-2 focus:ring-olive-100';

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-5" noValidate>
      <fieldset>
        <legend className="block text-sm font-semibold text-gray-800 mb-2">Your rating <span className="text-red-500">*</span></legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" onClick={() => setF({ ...f, rating: s })} onMouseEnter={() => setHover(s)}
              aria-label={`${s} star${s > 1 ? 's' : ''}`} aria-pressed={f.rating === s}
              className="p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-300">
              <Star size={30} aria-hidden="true"
                className={s <= (hover || f.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm font-semibold text-gray-800 mb-1.5">Your name <span className="text-red-500">*</span></span>
          <input className={input} value={f.name} onChange={set('name')} maxLength={REVIEW_LIMITS.name} autoComplete="name" required />
          <span className="block text-xs text-gray-400 mt-1">Shown with your review. A first name is fine.</span>
        </label>
        <label className="block">
          <span className="block text-sm font-semibold text-gray-800 mb-1.5">City</span>
          <input className={input} value={f.city} onChange={set('city')} maxLength={REVIEW_LIMITS.city} autoComplete="address-level2" />
        </label>
      </div>

      <label className="block">
        <span className="block text-sm font-semibold text-gray-800 mb-1.5">What did you order?</span>
        <select className={input} value={f.productType} onChange={set('productType')}>
          <option value="">Whole order / not one product</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {products.filter((p) => p.group === g).map((p) => <option key={p.type} value={p.type}>{p.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-gray-800 mb-1.5">Your review <span className="text-red-500">*</span></span>
        <textarea className={`${input} min-h-[130px]`} value={f.body} onChange={set('body')} maxLength={REVIEW_LIMITS.body} required
          placeholder="How did it taste? How was the packing and delivery?" />
        <span className="block text-xs text-gray-400 mt-1 text-right">{f.body.length}/{REVIEW_LIMITS.body}</span>
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-gray-800 mb-1.5">Phone number used for your order</span>
        <input className={input} value={f.phone} onChange={set('phone')} inputMode="tel" maxLength={20} autoComplete="tel-national" />
        <span className="block text-xs text-gray-400 mt-1">
          Optional and never shown. If it matches an order, your review gets an &ldquo;Ordered from us&rdquo; badge.
        </span>
      </label>

      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>Website <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label>
      </div>

      <label className="flex items-start gap-3 text-sm text-gray-600">
        <input type="checkbox" className="mt-1" checked={f.consent} onChange={set('consent')} required />
        <span>
          Andhra Store can show my review, name and city on this website. <span className="text-red-500">*</span>
        </span>
      </label>

      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

      <button type="submit" disabled={state.status === 'sending'}
        className="w-full sm:w-auto rounded-xl bg-olive-700 px-8 py-3 text-sm font-semibold text-white hover:bg-olive-800 disabled:opacity-60">
        {state.status === 'sending' ? 'Sending…' : 'Submit review'}
      </button>
      <p className="text-xs text-gray-400">
        We check every review before it goes live and publish good and bad ones alike. We only remove spam, abuse,
        personal details or reviews unrelated to our products. See our <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.
      </p>
    </form>
  );
}

const webPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: pageTitle,
  description: pageDesc,
  url: pageUrl,
  publisher: { '@type': 'Organization', name: 'Andhra Store', url: SITE_URL },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/home` },
    { '@type': 'ListItem', position: 2, name: 'Customer Reviews', item: pageUrl },
  ],
};

export default function ReviewsPage({ reviews = [], products = [] }) {
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${SITE_URL}/pickle17.jpeg`} />
        <meta property="og:image:alt" content="Andhra Store customer reviews" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta name="twitter:image" content={`${SITE_URL}/pickle17.jpeg`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      </Head>
      <Header />

      <main className="bg-cream min-h-screen">
        <section className="bg-gradient-to-br from-olive-800 via-olive-700 to-olive-900 text-white py-16 md:py-20" aria-label="Customer reviews">
          <div className="container-main text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-6" aria-hidden="true">
              <MessageSquareHeart size={32} className="text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-3">Customer Reviews</h1>
            <p className="text-olive-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              What our customers think of our pickles, podi, snacks and sweets. We post critical reviews as well as happy ones.
            </p>
            {count > 0 && (
              <div className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3">
                <span className="text-2xl font-heading font-bold">{average.toFixed(1)}</span>
                <Stars value={average} size={18} />
                <span className="text-sm text-olive-200">from {count} review{count > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </section>

        <nav aria-label="Breadcrumb" className="container-main pt-5 pb-1">
          <ol className="flex items-center gap-1.5 text-xs text-gray-400">
            <li><Link href="/home" className="hover:text-brand-500 transition-colors">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-600 font-medium">Customer Reviews</li>
          </ol>
        </nav>

        <section className="container-main py-8" aria-labelledby="reviews-list-heading">
          <div className="max-w-3xl mx-auto">
            <h2 id="reviews-list-heading" className="sr-only">Reviews</h2>
            {count === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                <p className="text-gray-700 font-semibold mb-1">No reviews yet.</p>
                <p className="text-sm text-gray-500">Ordered from us? Yours could be the first one here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => <ReviewCard key={r.id} r={r} />)}
              </div>
            )}
          </div>
        </section>

        <section id="write-review" className="container-main pb-16" aria-labelledby="write-review-heading">
          <div className="max-w-3xl mx-auto">
            <h2 id="write-review-heading" className="text-2xl font-heading font-bold text-gray-900 mb-1">Write a review</h2>
            <p className="text-sm text-gray-500 mb-5">Tell other customers what you liked, and what we could do better.</p>
            <ReviewForm products={products} />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
