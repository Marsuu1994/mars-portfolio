import {
  CaseRoute,
  type CaseRouteParams,
  caseMetadata,
  caseStaticParams,
} from '@/components/site/case-page/CaseRoute';
import {PROJECT_CASE_PAGES} from '@/content/casePages';

/** Every project's page is built ahead of time; any other address is not found. */
export const dynamicParams = false;

export const generateStaticParams = () => caseStaticParams(PROJECT_CASE_PAGES);

export const generateMetadata = (props: CaseRouteParams) =>
  caseMetadata(PROJECT_CASE_PAGES, props);

export default function ProjectCaseRoute({params}: CaseRouteParams) {
  return <CaseRoute collection={PROJECT_CASE_PAGES} params={params} />;
}
