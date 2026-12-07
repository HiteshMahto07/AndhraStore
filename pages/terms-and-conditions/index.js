import Link from 'next/link';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { FileText } from 'lucide-react';
import { SITE_URL } from '@/lib/seo';
import { DELIVERY_THRESHOLD, COD_CHARGE } from '@/lib/shipping';

const pageTitle = 'Terms & Conditions | Andhra Store';
const pageDesc  = 'The terms for buying from andhrastore.com: who we are, orders, prices, payment, cancellation, delivery, refunds and the law that applies.';
const pageUrl   = `${SITE_URL}/terms-and-conditions`;

// Business details are copied from the GST, FSSAI and Udyam certificates.
// Keep in sync with components/Footer.jsx and lib/schema.js.
const sections = [
  {
    id: 'about',
    title: '1. Who we are',
    content: [
      'This website, andhrastore.com, is run by M/S Andhra Store, a sole proprietorship owned by V Siddhardha Mune.',
      'Address: Vikas Enclave, Shop No-06, Nani Daman, Daman & Diu 396210, India.',
      'GSTIN: 26BURPM3959E1Z4. FSSAI Registration No.: 23223002000310. Udyam Registration No.: UDYAM-DD-01-0008689.',
      'In these terms, "we", "us" and "our" mean Andhra Store. "You" means the person using the website or placing an order.',
    ],
  },
  {
    id: 'using-the-site',
    title: '2. Accepting these terms',
    content: [
      'By using this website or placing an order, you agree to these terms, our Shipping Policy, our Return & Refund Policy and our Privacy Policy.',
      'If you do not agree, please do not place an order.',
    ],
  },
  {
    id: 'products',
    title: '3. Our products',
    content: [
      'Our pickles, podi, snacks and sweets are food products made in small batches. Colour, texture and size can differ a little from the photos on the website.',
      'Each product page lists its ingredients. If you have a food allergy, read the ingredients before you order.',
      'Store each product as described on its product page or label.',
    ],
  },
  {
    id: 'prices-payment',
    title: '4. Prices and payment',
    content: [
      'All prices are in Indian Rupees (₹) and include applicable taxes.',
      `Shipping is charged separately, as set out in our Shipping Policy. Orders of ₹${DELIVERY_THRESHOLD} and above ship free.`,
      `We accept Cash on Delivery, which carries an extra charge of ₹${COD_CHARGE}. When online payment (UPI, cards, net banking through Razorpay) is shown at checkout, you can use that instead.`,
      'The price that applies is the one shown at checkout when you place your order. If a price on the website is wrong because of an error, we will contact you before dispatch, and you can cancel the order for a full refund of anything you paid.',
    ],
  },
  {
    id: 'orders',
    title: '5. Orders',
    content: [
      'Your order is an offer to buy. A contract is formed when we confirm the order.',
      'We may decline or cancel an order, for example if a product is out of stock or we cannot deliver to the address given. If that happens, we will tell you and refund anything you paid in full.',
      'Please make sure your name, phone number and delivery address are correct. We are not responsible for delays or failed deliveries caused by incorrect details.',
    ],
  },
  {
    id: 'cancellation',
    title: '6. Cancelling an order',
    content: [
      'You can cancel an order until it is dispatched. Call or WhatsApp us on +91 87583 02568 with your order ID.',
      'Once an order has been handed to the courier, it can no longer be cancelled.',
      'If you paid online and cancel before dispatch, we refund the full amount to your original payment method.',
    ],
  },
  {
    id: 'delivery',
    title: '7. Delivery',
    content: [
      'We deliver across India. Shipping charges and delivery times are set out in our Shipping Policy.',
    ],
    link: { href: '/shipping-policy', label: 'Read the Shipping Policy' },
  },
  {
    id: 'returns',
    title: '8. Returns and refunds',
    content: [
      'Food products cannot be returned once delivered, for hygiene and food safety reasons.',
      'If your order arrives damaged, wrong, spoiled or incomplete, contact us within 24 hours of delivery with photos or a video. Our Return & Refund Policy explains the full process.',
    ],
    link: { href: '/return-policy', label: 'Read the Return & Refund Policy' },
  },
  {
    id: 'content',
    title: '9. Website content',
    content: [
      'The text, photos, logo and other content on this website belong to Andhra Store. Do not copy or reuse them without our written permission.',
    ],
  },
  {
    id: 'liability',
    title: '10. Our responsibility to you',
    content: [
      'If something goes wrong with an order, our responsibility is limited to the amount you paid for that order.',
      'Nothing in these terms limits any rights you have under Indian consumer protection law.',
    ],
  },
  {
    id: 'law',
    title: '11. Governing law',
    content: [
      'These terms are governed by the laws of India. Any dispute will be handled by the courts at Daman, Dadra and Nagar Haveli and Daman and Diu.',
    ],
  },
  {
    id: 'changes',
    title: '12. Changes to these terms',
    content: [
      'We may update these terms from time to time. The version on this page when you place an order is the one that applies to that order.',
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
    { '@type': 'ListItem', position: 2, name: 'Terms & Conditions', item: pageUrl },
  ],
};

export default function TermsAndConditions() {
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
        <meta property="og:image:alt" content="Andhra Store terms and conditions" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta name="twitter:image" content={`${SITE_URL}/pickle17.jpeg`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      </Head>
      <Header />

      <main className="bg-cream min-h-screen">

        {/* Hero */}
        <section className="bg-gradient-to-br from-olive-800 via-olive-700 to-olive-900 text-white py-16 md:py-24" aria-label="Terms and conditions hero">
          <div className="container-main text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-6" aria-hidden="true">
              <FileText size={32} className="text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-3">Terms &amp; Conditions</h1>
            <p className="text-olive-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              These terms apply when you buy from andhrastore.com. Please read them before you place an order.
            </p>
            <p className="text-olive-300 text-xs mt-4">Last updated: December 7, 2026</p>
          </div>
        </section>

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="container-main pt-5 pb-1">
          <ol className="flex items-center gap-1.5 text-xs text-gray-400">
            <li><Link href="/home" className="hover:text-brand-500 transition-colors">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-600 font-medium">Terms &amp; Conditions</li>
          </ol>
        </nav>

        <section className="container-main py-8 md:py-12" aria-labelledby="terms-heading">
          <h2 id="terms-heading" className="sr-only">Terms and conditions</h2>
          <div className="max-w-3xl mx-auto space-y-6">

            {sections.map((section) => (
              <div key={section.id} id={section.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">{section.title}</h2>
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
            ))}

            {/* Contact */}
            <div className="bg-olive-50 border border-olive-200 rounded-2xl p-6 md:p-8 text-center">
              <h2 className="text-lg font-heading font-bold text-gray-900 mb-2">Questions about these terms?</h2>
              <p className="text-sm text-gray-600 mb-5">Contact us and we will answer.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
                <a href="mailto:Andhrastore.india@gmail.com"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-olive-600 text-white rounded-lg hover:bg-olive-700 transition-colors font-medium text-xs">
                  📧 Andhrastore.india@gmail.com
                </a>
                <a href="https://wa.me/918758302568" target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-xs">
                  💬 WhatsApp: +91 87583 02568
                </a>
                <a href="tel:+918758302568"
                   className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-xs">
                  📞 +91 87583 02568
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
