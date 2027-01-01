import Image from 'next/image';
import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {
  type Article,
  type ArticleBlock,
  ArticleBlockKind,
} from '@/content/article';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {ArticleCode} from './ArticleCode';
import {ArticleFigure} from './ArticleFigure';
import {ArticleTable} from './ArticleTable';
import {ArticleText} from './ArticleText';
import {ArticleVideo} from './ArticleVideo';
import {PICTURE_SIZES, REFERENCES_HEADING} from './constants';

interface ArticleBodyProps {
  article: Article;
}

/** A part's heading, with more room above it than between paragraphs */
const HEADING_CLASS = classNames(
  'm-0 mt-6 leading-[1.3] font-semibold tracking-[-0.01em] text-ink',
  // 23px on desktop, 20px on a phone
  'text-[23px] max-phone:text-[20px]',
);

/** A list, its items one under the other */
const LIST_CLASS = 'm-0 flex flex-col gap-2';

/**
 * A detail page's article: its blocks from top to bottom, then the sources it
 * cites, if any. Fireworks keep off it on a phone.
 */
export const ArticleBody = ({
  article: {body, references},
}: ArticleBodyProps) => {
  const renderBlock = (block: ArticleBlock, index: number) => {
    switch (block.kind) {
      case ArticleBlockKind.Paragraph:
        return (
          <p key={index} className="m-0">
            <ArticleText text={block.text} />
          </p>
        );
      case ArticleBlockKind.Heading:
        return (
          <h2 key={index} className={HEADING_CLASS}>
            <ArticleText text={block.text} />
          </h2>
        );
      case ArticleBlockKind.Quote:
        return (
          <blockquote
            key={index}
            className={classNames(
              // Behind a red rule
              'm-0 border-l-2 border-accent pl-5',
              // Set apart in the serif's italic, a little larger
              'font-serif text-[1.15em] leading-normal text-ink italic',
            )}
          >
            <ArticleText text={block.text} />
          </blockquote>
        );
      case ArticleBlockKind.List: {
        const items = block.items.map(item => (
          <li key={item}>
            <ArticleText text={item} />
          </li>
        ));
        return block.numbered ? (
          <ol
            key={index}
            className={classNames(
              LIST_CLASS,
              // Room for the number, in a quieter ink
              'list-decimal pl-6 marker:text-ink-muted',
            )}
          >
            {items}
          </ol>
        ) : (
          <ul
            key={index}
            className={classNames(
              LIST_CLASS,
              'list-disc pl-5 marker:text-ink-faint',
            )}
          >
            {items}
          </ul>
        );
      }
      case ArticleBlockKind.Code:
        return (
          <ArticleCode
            key={index}
            code={block.code}
            highlight={block.highlight}
          />
        );
      case ArticleBlockKind.Table:
        return (
          <ArticleTable key={index} columns={block.columns} rows={block.rows} />
        );
      case ArticleBlockKind.Drawing:
        return (
          <ArticleFigure
            key={index}
            frameClassName="px-16 py-5 max-phone:p-2"
            caption={block.caption}
          >
            <DrawingFigure drawing={block.drawing} label={block.label} />
          </ArticleFigure>
        );
      case ArticleBlockKind.Picture:
        return (
          <ArticleFigure key={index} caption={block.caption}>
            <Image
              src={block.src}
              alt={block.label}
              width={block.width}
              height={block.height}
              sizes={PICTURE_SIZES}
              className="block h-auto w-full"
            />
          </ArticleFigure>
        );
      case ArticleBlockKind.Video:
        return (
          <ArticleFigure key={index} caption={block.caption}>
            <ArticleVideo youtubeId={block.youtubeId} label={block.label} />
          </ArticleFigure>
        );
      default: {
        const unhandled: never = block;
        return unhandled;
      }
    }
  };

  return (
    <div
      {...FIREWORKS_AVOID_PROPS}
      className={classNames(
        // One block under the other, a little below the head
        'mt-8 flex flex-col gap-5 max-phone:mt-7',
        // The body's text: 17px on desktop, 16px on a phone
        'font-sans text-[17px] leading-[1.7] text-ink-soft max-phone:text-[16px]',
      )}
    >
      {body.map(renderBlock)}
      {references.length > 0 && (
        <h2 className={HEADING_CLASS}>{REFERENCES_HEADING}</h2>
      )}
      {references.map(reference => (
        <p
          key={reference}
          // The next lines sit in from the first, as APA sets a source
          className="m-0 pl-6 -indent-6 text-[14px] leading-[1.6] text-ink-muted"
        >
          <ArticleText text={reference} />
        </p>
      ))}
    </div>
  );
};
