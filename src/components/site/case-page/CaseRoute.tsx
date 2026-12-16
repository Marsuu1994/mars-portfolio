import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {type CaseCollection, casePageOf} from '@/content/casePages';
import {CasePage} from './CasePage';

/** What a case page's route is given: the last part of its address */
export interface CaseRouteParams {
  params: Promise<{slug: string}>;
}

/** Every case of a section has its page built ahead of time */
export const caseStaticParams = ({entries}: CaseCollection) =>
  entries.map(({slug}) => ({slug}));

/** A case's page is named for its title, and described by its lede */
export const caseMetadata = async (
  collection: CaseCollection,
  {params}: CaseRouteParams,
): Promise<Metadata> => {
  const casePage = casePageOf(collection, (await params).slug);
  if (!casePage) return {};
  const {title, lede} = casePage.entry;
  return {title: `${title} · Mars Chu`, description: lede};
};

interface CaseRouteProps extends CaseRouteParams {
  collection: CaseCollection;
}

/** A case's page in a section, or not found for an address that isn't a case's */
export const CaseRoute = async ({collection, params}: CaseRouteProps) => {
  const casePage = casePageOf(collection, (await params).slug);
  if (!casePage) notFound();
  return <CasePage {...casePage} />;
};
