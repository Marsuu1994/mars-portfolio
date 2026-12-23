import {classNames} from '@/components/ui/classNames';
import type {DetailPageContent} from '@/content/details';
import {DetailFigure} from './DetailFigure';
import {DetailHead} from './DetailHead';
import {MoreDetails} from './MoreDetails';
import {BackLink} from './BackLink';
import {BACK_TO, DETAIL_COLUMN, DETAIL_ROOM} from './constants';

interface DetailBodyProps extends DetailPageContent {
  /** The case's section on the home page, where the way back leads */
  sectionHref: string;
}

/**
 * What a detail page shows on its sheet: the case's drawing on top, then one
 * column with the head, the section's other cases and the way back. The
 * page's own text comes later, page by page.
 */
export const DetailBody = ({
  entry: {boxName, displayCase, stage},
  others,
  backLabel,
  moreHeading,
  sectionHref,
}: DetailBodyProps) => {
  const {title, description, updated, drawing, drawingLabel} = displayCase;
  // Room for the header above, and margins at the sides
  return (
    <div
      className={classNames(DETAIL_ROOM, 'gutter-4 sheet:px-(--sheet-padding)')}
    >
      <DetailFigure
        drawing={drawing}
        drawingLabel={drawingLabel}
        stage={stage}
      />
      <article className={classNames(DETAIL_COLUMN, 'mt-9')}>
        <DetailHead
          eyebrow={boxName}
          title={title}
          description={description}
          updated={updated}
        />
      </article>
      <div className={classNames(DETAIL_COLUMN, 'mt-16')}>
        <MoreDetails heading={moreHeading} entries={others} />
        <BackLink
          sectionHref={sectionHref}
          className="mt-[26px] block text-[13px]"
        >
          {BACK_TO} {backLabel}
        </BackLink>
      </div>
    </div>
  );
};
