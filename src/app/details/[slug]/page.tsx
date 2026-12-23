import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {DetailPage} from '@/components/site/details-page/DetailPage';
import {DETAIL_SLUGS, detailPageOf} from '@/content/details';

interface DetailRouteProps {
  params: Promise<{slug: string}>;
}

/** Every case's detail page is built ahead of time; any other address is not found. */
export const dynamicParams = false;

export const generateStaticParams = () => DETAIL_SLUGS.map(slug => ({slug}));

/** A detail page is named for its case's title (the root layout adds the site's name), and described by its description */
export const generateMetadata = async ({
  params,
}: DetailRouteProps): Promise<Metadata> => {
  const detailPage = detailPageOf((await params).slug);
  if (!detailPage) return {};
  const {title, description} = detailPage.entry.displayCase;
  return {title, description};
};

export default async function DetailRoute({params}: DetailRouteProps) {
  const detailPage = detailPageOf((await params).slug);
  if (!detailPage) notFound();
  return <DetailPage {...detailPage} />;
}
