import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {CasePage} from '@/components/site/case-page/CasePage';
import {productCasePageOf} from '@/content/productCasePage';
import {PRODUCT_CASES} from '@/content/productSection';

interface ProductCaseRouteProps {
  params: Promise<{slug: string}>;
}

/** Every product case's page is built ahead of time; any other address is not found. */
export const dynamicParams = false;

export const generateStaticParams = () =>
  PRODUCT_CASES.map(({productCase: {slug}}) => ({slug}));

/** Named for its case, and, like the home page, kept out of search engines while it is at /v1 (#7). */
export const generateMetadata = async ({
  params,
}: ProductCaseRouteProps): Promise<Metadata> => {
  const casePage = productCasePageOf((await params).slug);
  const robots = {index: false, follow: false};
  if (!casePage) return {robots};
  const {title, description} = casePage.entry.productCase;
  return {title: `${title} · Mars Chu`, description, robots};
};

export default async function ProductCaseRoute({
  params,
}: ProductCaseRouteProps) {
  const casePage = productCasePageOf((await params).slug);
  if (!casePage) notFound();
  return <CasePage {...casePage} />;
}
