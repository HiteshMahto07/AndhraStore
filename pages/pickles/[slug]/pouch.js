/**
 * Pouch variant of a pickle page.
 *
 * Not linked directly: next.config.mjs serves this for /pickles/<slug>?packaging=pouch
 * (the URL in the address bar stays the same). Pages are static, so a "#pouch"
 * fragment never reached the server and Google saw the glass jar price for the
 * pouch item in the product feed. This variant renders the pouch price, image
 * and offer in the initial HTML. Canonical stays /pickles/<slug>.
 */
import PickleDetail, { getStaticProps as getPickleProps } from '../[slug].js';
import PickleData from '@/data/pickles.json';
import { TYPE_TO_SLUG } from '@/lib/seo';
import { hasPouch } from '@/lib/packaging';

export async function getStaticPaths() {
  const paths = PickleData
    .filter((p) => hasPouch(p) && TYPE_TO_SLUG[p.type])
    .map((p) => ({ params: { slug: TYPE_TO_SLUG[p.type] } }));
  return { paths, fallback: false };
}

export async function getStaticProps(ctx) {
  const result = await getPickleProps(ctx);
  if (!result.props || !hasPouch(result.props.pickle)) return { notFound: true };
  return { props: { ...result.props, initialPackaging: 'pouch' } };
}

export default PickleDetail;
