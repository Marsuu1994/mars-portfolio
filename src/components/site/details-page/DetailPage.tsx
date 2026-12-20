import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import type {DetailPageContent} from '@/content/details';
import {DetailFigure} from './DetailFigure';
import {DetailHead} from './DetailHead';
import {DetailsHeader} from './DetailsHeader';
import {MoreDetails} from './MoreDetails';

type DetailPageProps = DetailPageContent;

/**
 * A case's detail page: the header, the fireworks at the sides, and on the
 * sheet, in one column, the head, the case's drawing, then the section's
 * other cases. The page's own text comes later, page by page.
 */
export const DetailPage = ({
  entry: {boxName, displayCase},
  others,
  backLabel,
  moreHeading,
  sectionHref,
}: DetailPageProps) => {
  const {title, description, drawing, drawingLabel} = displayCase;
  return (
    <>
      <Fireworks />
      <DetailsHeader sectionHref={sectionHref} backLabel={backLabel} />
      <Sheet>
        {/* Room for the header above, margins at the sides, and everything in one column */}
        <div className="section-room gutter-4 sheet:px-14">
          <article className="mx-auto flex max-w-[680px] flex-col gap-9">
            <DetailHead eyebrow={boxName} title={title} hook={description} />
            <DetailFigure drawing={drawing} drawingLabel={drawingLabel} />
          </article>
          <div className="mx-auto mt-16 max-w-[680px]">
            <MoreDetails heading={moreHeading} entries={others} />
          </div>
        </div>
      </Sheet>
    </>
  );
};
