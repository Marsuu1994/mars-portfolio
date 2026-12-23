import type {DetailPageContent} from '@/content/details';
import {HOME_PATH} from '../page-shell/constants';
import {PageSkeleton} from '../page-shell/PageSkeleton';
import {DetailBody} from './DetailBody';
import {DetailHeader} from './DetailHeader';

type DetailPageProps = DetailPageContent;

/**
 * A case's detail page on the page skeleton: its header with the way back,
 * and its body on the sheet.
 */
export const DetailPage = (content: DetailPageProps) => {
  const {section, backLabel} = content;
  const sectionHref = `${HOME_PATH}#${section}`;
  return (
    <PageSkeleton
      renderChrome={sheet => (
        <>
          <DetailHeader sectionHref={sectionHref} backLabel={backLabel} />
          {sheet}
        </>
      )}
    >
      <DetailBody {...content} sectionHref={sectionHref} />
    </PageSkeleton>
  );
};
