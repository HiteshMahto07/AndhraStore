import Link from 'next/link';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Truck, Clock, IndianRupee, MapPin, AlertTriangle, XCircle } from 'lucide-react';
import { SITE_URL } from '@/lib/seo';
import {
  DELIVERY_THRESHOLD, DELIVERY_NUDGE_AT, DELIVERY_CHARGE_LOW, DELIVERY_CHARGE_NUDGE,
  COD_CHARGE, DISPATCH_DAYS, DELIVERY_DAYS,
} from '@/lib/shipping';

// All numbers come from lib/shipping.js, the same rules checkout uses.
const dispatch = `${DISPATCH_DAYS.min}–${DISPATCH_DAYS.max} days`;
const delivery = `${DELIVERY_DAYS.min}–${DELIVERY_DAYS.max} days`;

const pageTitle = 'Shipping Policy | Andhra Store';
const pageDesc  = `Andhra Store ships across India from Nani Daman. Orders are dispatched in ${dispatch} and delivered in ${delivery}. Free shipping on orders of ₹${DELIVERY_THRESHOLD} and above.`;
const pageUrl   = `${SITE_URL}/shipping-policy`;

const rates = [
  { order: `₹${DELIVERY_THRESHOLD} and above`,                          charge: 'Free' },
  { order: `₹${DELIVERY_NUDGE_AT} to ₹${DELIVERY_THRESHOLD - 1}`,      charge: `₹${DELIVERY_CHARGE_NUDGE}` },
  { order: `Under ₹${DELIVERY_NUDGE_AT}`,                               charge: `₹${DELIVERY_CHARGE_LOW}` },
];

const sections = [
  {
    id: 'delivery-times',
    icon: Clock,
    title: 'Dispatch and delivery times',
    content: [
      `We dispatch your order within ${dispatch} of confirming it.`,
      `After dispatch, delivery takes ${delivery}, depending on where you are in India.`,
    ],
  },
  {
    id: 'where-we-deliver',
    icon: MapPin,
    title: 'Where we deliver',
    content: [
      'We ship from our store at Vikas Enclave, Shop No-06, Nani Daman, Daman & Diu 396210.',
      'We deliver to addresses across India. We do not ship outside India.',
    ],
  },
  {
    id: 'damaged-or-wrong',
    icon: AlertTriangle,
    title: 'If your order arrives damaged or wrong',
    content: [
      'Contact us within 24 hours of delivery with photos or a short video of the problem.',
      'Our Return & Refund Policy explains what we cover and how refunds work.',
    ],
    link: { href: '/return-policy', label: 'Read the Return & Refund Policy' },
  },
  {
    id: 'cancellation',
    icon: XCircle,
    title: 'Cancelling an order',
    content: [
      'You can cancel an order until it is dispatched. Call or WhatsApp us on +91 87583 02568 with your order ID.',
      'Once an order has been handed to the courier, it can no longer be cancelled.',
    ],
  },
];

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
    { '@type': 'ListItem', position: 2, name: 'Shipping Policy', item: pageUrl },
  ],
};

export default function ShippingPolicy() {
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
        <meta property="og:image:alt" content="Andhra Store shipping policy" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta name="twitter:image" content={`${SITE_URL}/pickle17.jpeg`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      </Head>
      <Header />

      <main className="bg-cream min-h-screen">

        {/* Hero */}
        <section className="bg-gradient-to-br from-olive-800 via-olive-700 to-olive-900 text-white py-16 md:py-24" aria-label="Shipping policy hero">
          <div className="container-main text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-6" aria-hidden="true">
              <Truck size={32} className="text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-3">Shipping Policy</h1>
            <p className="text-olive-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              We ship from our store in Nani Daman to addresses across India. Here is what shipping costs and how long it takes.
            </p>
            <p className="text-olive-300 text-xs mt-4">Last updated: December 7, 2026</p>
          </div>
        </section>

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="container-main pt-5 pb-1">
          <ol className="flex items-center gap-1.5 text-xs text-gray-400">
            <li><Link href="/home" className="hover:text-brand-500 transition-colors">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-600 font-medium">Shipping Policy</li>
          </ol>
        </nav>

        {/* At a glance */}
        <section className="container-main pt-6 pb-2" aria-label="Shipping at a glance">
          <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Dispatch', value: dispatch, sub: 'After order confirmation' },
              { label: 'Delivery', value: delivery, sub: 'After dispatch, across India' },
              { label: 'Free shipping', value: `₹${DELIVERY_THRESHOLD}+`, sub: 'Order subtotal' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{s.label}</p>
                <p className="text-2xl font-heading font-bold text-olive-700 my-1">{s.value}</p>
                <p className="text-xs text-gray-400">{s.sub}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container-main py-8 md:py-12" aria-labelledby="shipping-sections-heading">
          <h2 id="shipping-sections-heading" className="sr-only">Shipping policy sections</h2>
          <div className="max-w-3xl mx-auto space-y-6">

            {/* Charges */}
            <div id="shipping-charges" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl border bg-olive-50 border-olive-100" aria-hidden="true">
                  <IndianRupee size={20} className="text-olive-600" />
                </div>
                <h2 className="text-lg font-heading font-bold text-gray-900">Shipping charges</h2>
              </div>
              <table className="w-full text-sm mb-4">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th scope="col" className="py-2 font-semibold">Order subtotal</th>
                    <th scope="col" className="py-2 font-semibold text-right">Shipping</th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map((r) => (
                    <tr key={r.order} className="border-b border-gray-50 last:border-0">
                      <td className="py-2.5 text-gray-700">{r.order}</td>
                      <td className="py-2.5 text-right font-semibold text-gray-900">{r.charge}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="space-y-2.5" role="list">
                <li className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-olive-400 flex-shrink-0" aria-hidden="true" />
                  The same rates apply to every delivery address in India. You see the exact charge at checkout before you place the order.
                </li>
                <li className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-olive-400 flex-shrink-0" aria-hidden="true" />
                  Cash on Delivery orders have an extra ₹{COD_CHARGE} COD charge on top of shipping.
                </li>
              </ul>
            </div>

            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} id={section.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl border bg-olive-50 border-olive-100" aria-hidden="true">
                      <Icon size={20} className="text-olive-600" />
                    </div>
                    <h2 className="text-lg font-heading font-bold text-gray-900">{section.title}</h2>
                  </div>
                  <ul className="space-y-2.5" role="list">
                    {section.content.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-olive-400 flex-shrink-0" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {section.link && (
                    <Link href={section.link.href} className="inline-block mt-4 text-sm font-semibold text-olive-700 hover:text-olive-800 underline underline-offset-2">
                      {section.link.label}
                    </Link>
                  )}
                </div>
              );
            })}

            {/* Contact */}
            <div className="bg-olive-50 border border-olive-200 rounded-2xl p-6 md:p-8 text-center">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-2">Questions about a delivery?</h2>
              <p className="text-sm text-gray-600 mb-5">Send us your order ID and we will check where your order is.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
                <a href="https://wa.me/918758302568" target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-olive-600 text-white rounded-lg hover:bg-olive-700 transition-colors font-medium text-xs">
                  💬 WhatsApp: +91 87583 02568
                </a>
                <a href="tel:+918758302568"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-xs">
                  📞 +91 87583 02568
                </a>
                <a href="mailto:Andhrastore.india@gmail.com"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-xs">
                  📧 Andhrastore.india@gmail.com
                </a>
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
