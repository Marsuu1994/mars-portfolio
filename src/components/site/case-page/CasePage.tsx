import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import type {CasePageContent} from '@/content/casePages';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {ArticleBody} from './ArticleBody';
import {ArticleFigure} from './ArticleFigure';
import {ArticleHead} from './ArticleHead';
import {CaseHeader} from './CaseHeader';
import {MoreCases} from './MoreCases';
import {readingMinutes} from './readingMinutes';

type CasePageProps = CasePageContent;

/**
 * A case's page, in the product section, Projects or Work: the header, the
 * fireworks at the sides, and on the sheet the article, its head, the case's
 * drawing and its body, in one column of text, then the section's other
 * cases.
 */
export const CasePage = ({
  entry: {kicker, title, lede, drawing, drawingLabel, article},
  others,
  backLabel,
  moreHeading,
  homeHref,
  sectionHref,
}: CasePageProps) => {
  const {heroCaption, body} = article;
  return (
    <>
      <Fireworks />
      <CaseHeader
        homeHref={homeHref}
        sectionHref={sectionHref}
        backLabel={backLabel}
      />
      <Sheet>
        {/* Room for the header above, margins at the sides, and the text in one column */}
        <div className="section-room gutter-4 sheet:px-14">
          <article className="mx-auto flex max-w-[680px] flex-col gap-9">
            <ArticleHead
              kicker={kicker}
              title={title}
              lede={lede}
              minutes={readingMinutes(body)}
            />
            <ArticleFigure caption={heroCaption} isDrawing>
              <DrawingFigure drawing={drawing} label={drawingLabel} />
            </ArticleFigure>
            <ArticleBody blocks={body} />
          </article>
          <div className="mx-auto mt-16 max-w-[680px] sheet:max-w-none">
            <MoreCases heading={moreHeading} entries={others} />
          </div>
        </div>
      </Sheet>
    </>
  );
};
