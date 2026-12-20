import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import type {DetailPageContent} from '@/content/details';
import {DetailFigure} from './DetailFigure';
import {DetailHead} from './DetailHead';
import {DetailsHeader} from './DetailsHeader';
import {MoreDetails} from './MoreDetails';
import {BackLink} from './BackLink';
import {BACK_TO, DETAIL_COLUMN, DETAIL_ROOM} from './constants';
import {classNames} from '@/components/ui/classNames';

type DetailPageProps = DetailPageContent;

/**
 * A case's detail page: the header, and the fireworks at the sides. On the
 * sheet, one column holds the way back, the head, the case's drawing, the
 * section's other cases, and the way back again. The page's own text comes
 * later, page by page.
 */
export const DetailPage = ({
  entry: {boxName, displayCase},
  others,
  backLabel,
  moreHeading,
  sectionHref,
}: DetailPageProps) => {
  const {title, description, updated, drawing, drawingLabel} = displayCase;
  return (
    <>
      <Fireworks />
      <DetailsHeader />
      <Sheet>
        {/* Room for the header above, margins at the sides, and everything in one column */}
        <div className={classNames(DETAIL_ROOM, 'gutter-4 sheet:px-14')}>
          <div className={classNames(DETAIL_COLUMN, 'flex')}>
            <BackLink sectionHref={sectionHref} className="mb-[21px]">
              {backLabel}
            </BackLink>
          </div>
          <article className={classNames(DETAIL_COLUMN, 'flex flex-col gap-9')}>
            <DetailHead
              eyebrow={boxName}
              title={title}
              description={description}
              updated={updated}
            />
            <DetailFigure drawing={drawing} drawingLabel={drawingLabel} />
          </article>
          <div className={classNames(DETAIL_COLUMN, 'mt-16')}>
            <MoreDetails heading={moreHeading} entries={others} />
            <BackLink sectionHref={sectionHref} className="mt-[26px] block">
              {BACK_TO} {backLabel}
            </BackLink>
          </div>
        </div>
      </Sheet>
    </>
  );
};
