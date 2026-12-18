import {
  CaseRoute,
  type CaseRouteParams,
  caseMetadata,
  caseStaticParams,
} from '@/components/site/case-page/CaseRoute';
import {PRODUCT_CASE_PAGES} from '@/content/casePages';

/** Every product case's page is built ahead of time; any other address is not found. */
export const dynamicParams = false;

export const generateStaticParams = () => caseStaticParams(PRODUCT_CASE_PAGES);

export const generateMetadata = (props: CaseRouteParams) =>
  caseMetadata(PRODUCT_CASE_PAGES, props);

export default function ProductCaseRoute({params}: CaseRouteParams) {
  return <CaseRoute collection={PRODUCT_CASE_PAGES} params={params} />;
}
