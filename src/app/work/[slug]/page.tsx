import {
  CaseRoute,
  type CaseRouteParams,
  caseMetadata,
  caseStaticParams,
} from '@/components/site/case-page/CaseRoute';
import {WORK_CASE_PAGES} from '@/content/casePages';

/** Every work case's page is built ahead of time; any other address is not found. */
export const dynamicParams = false;

export const generateStaticParams = () => caseStaticParams(WORK_CASE_PAGES);

export const generateMetadata = (props: CaseRouteParams) =>
  caseMetadata(WORK_CASE_PAGES, props);

export default function WorkCaseRoute({params}: CaseRouteParams) {
  return <CaseRoute collection={WORK_CASE_PAGES} params={params} />;
}
