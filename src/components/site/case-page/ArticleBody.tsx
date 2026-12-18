import {type ArticleBlock, ArticleBlockKind} from '@/content/article';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {ArticleFigure} from './ArticleFigure';
import {ArticlePicture} from './ArticlePicture';
import {ArticleText} from './ArticleText';

interface ArticleBodyProps {
  blocks: readonly ArticleBlock[];
}

/** How each kind of block's text is set */
const TEXT_CLASS_NAME = {
  /** The body's text: a reading serif, large, with room between the lines */
  body: 'm-0 font-serif text-[19px] leading-[1.7] text-ink max-phone:text-[17.5px]',
  /** A part's heading, with more room above it than between paragraphs */
  heading:
    'm-0 mt-5 font-sans text-[23px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink max-phone:text-[20px]',
  /** A pulled-out line: larger, in italic, behind a red rule */
  quote:
    'm-0 border-l-[3px] border-accent py-1 pl-5 font-serif text-[23px] leading-[1.5] text-ink italic max-phone:text-[20px]',
  list: 'm-0 flex list-disc flex-col gap-2 pl-6 font-serif text-[19px] leading-[1.7] text-ink marker:text-ink-muted max-phone:text-[17.5px]',
};

/**
 * An article's body, its blocks from top to bottom: paragraphs, headings,
 * figures, pictures, quotes, lists and code. Fireworks keep off it on a
 * phone.
 */
export const ArticleBody = ({blocks}: ArticleBodyProps) => {
  const renderBlock = (block: ArticleBlock, index: number) => {
    switch (block.kind) {
      case ArticleBlockKind.Paragraph:
        return (
          <p key={index} className={TEXT_CLASS_NAME.body}>
            <ArticleText text={block.text} />
          </p>
        );
      case ArticleBlockKind.Heading:
        return (
          <h2 key={index} className={TEXT_CLASS_NAME.heading}>
            {block.text}
          </h2>
        );
      case ArticleBlockKind.Figure: {
        const {drawing, label, caption} = block;
        return (
          <ArticleFigure key={index} caption={caption} isDrawing>
            <DrawingFigure drawing={drawing} label={label} />
          </ArticleFigure>
        );
      }
      case ArticleBlockKind.Picture: {
        const {src, width, height, alt, caption} = block;
        return (
          <ArticleFigure key={index} caption={caption} isDrawing={false}>
            <ArticlePicture src={src} width={width} height={height} alt={alt} />
          </ArticleFigure>
        );
      }
      case ArticleBlockKind.Quote:
        return (
          <blockquote key={index} className={TEXT_CLASS_NAME.quote}>
            {block.text}
          </blockquote>
        );
      case ArticleBlockKind.List:
        return (
          <ul key={index} className={TEXT_CLASS_NAME.list}>
            {block.items.map(item => (
              <li key={item}>
                <ArticleText text={item} />
              </li>
            ))}
          </ul>
        );
      case ArticleBlockKind.Code: {
        const {note, code} = block;
        return (
          <figure
            key={index}
            className="m-0 overflow-hidden rounded-md border border-hairline bg-tint"
          >
            <figcaption className="border-b border-hairline px-4 py-2 font-mono text-[11px] tracking-[0.04em] text-ink-muted">
              {note}
            </figcaption>
            <pre className="m-0 px-4 py-3 font-mono text-[13px] leading-[1.65] break-words whitespace-pre-wrap text-ink">
              <code>{code}</code>
            </pre>
          </figure>
        );
      }
      default: {
        const unhandled: never = block;
        throw new Error(`No block for ${JSON.stringify(unhandled)}`);
      }
    }
  };

  return (
    <div {...FIREWORKS_AVOID_PROPS} className="flex flex-col gap-7">
      {blocks.map(renderBlock)}
    </div>
  );
};
