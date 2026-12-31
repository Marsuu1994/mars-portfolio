import {classNames} from '@/components/ui/classNames';
import {ARTICLE_FRAME} from './constants';

interface ArticleCodeProps {
  code: string;
  /** Words of the code to pick out in red */
  highlight: string;
}

/** A line of code that is only a comment */
const COMMENT_LINE = /^\s*\/\//;

/**
 * Lines of code in an article, in a frame as wide as the text. A line too
 * long for the frame scrolls sideways inside it.
 */
export const ArticleCode = ({code, highlight}: ArticleCodeProps) => {
  const renderLine = (line: string) => {
    if (COMMENT_LINE.test(line))
      return <span className="text-ink-muted">{line}</span>;
    const [before, ...after] = line.split(highlight);
    if (after.length === 0) return line;
    return (
      <>
        {before}
        <span className="font-medium text-accent-text">{highlight}</span>
        {after.join(highlight)}
      </>
    );
  };

  return (
    <pre
      className={classNames(
        ARTICLE_FRAME,
        // A long line scrolls inside the frame
        'm-0 my-2 overflow-x-auto px-5 py-4.5',
        // 13px on desktop, 12px on a phone
        'font-mono text-[13px] leading-[1.65] text-ink-soft max-phone:text-[12px]',
      )}
    >
      <code>
        {code.split('\n').map((line, index) => (
          <span key={index}>
            {index > 0 && '\n'}
            {renderLine(line)}
          </span>
        ))}
      </code>
    </pre>
  );
};
