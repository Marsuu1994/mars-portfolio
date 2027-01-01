import {classNames} from '@/components/ui/classNames';
import {FOCUS_RING, NEW_TAB_PROPS} from '@/components/ui/page-frame/constants';
import {ArticleRole} from './ArticleRole';
import {InlineStyle, inlineRuns} from './inlineRuns';

interface ArticleTextProps {
  /** A block's text, with its marks (`src/content/article.ts`) */
  text: string;
}

/** A source's address, on another site; another case's page has a path alone */
const OTHER_SITE = /^https?:/;

/** A block's text, its marked words in bold, in italic, as code, as links or as About's roles. */
export const ArticleText = ({text}: ArticleTextProps) =>
  inlineRuns(text).map((run, index) => {
    const {style, text: runText} = run;
    switch (style) {
      case InlineStyle.Plain:
        return runText;
      case InlineStyle.Bold:
        return (
          <strong key={index} className="font-semibold text-ink">
            {runText}
          </strong>
        );
      case InlineStyle.Italic:
        return <em key={index}>{runText}</em>;
      case InlineStyle.Code:
        return (
          <code
            key={index}
            className={classNames(
              // The typewriter face, a little smaller, so it sits level with the words around it
              'font-mono text-[0.88em] text-ink',
              // On a soft grey patch
              'rounded-[3px] bg-wash px-[5px] py-[2px]',
            )}
          >
            {runText}
          </code>
        );
      case InlineStyle.Link: {
        const {href} = run;
        // A source opens in a tab of its own, as a profile in Contact does
        const newTab = OTHER_SITE.test(href) ? NEW_TAB_PROPS : {};
        return (
          <a
            key={index}
            href={href}
            {...newTab}
            className={classNames(
              FOCUS_RING,
              // In ink over a quiet line
              'text-ink underline decoration-ink-faint underline-offset-[3px]',
              // A long address breaks anywhere rather than run past the column
              '[overflow-wrap:anywhere]',
            )}
          >
            {runText}
          </a>
        );
      }
      case InlineStyle.Role:
        return <ArticleRole key={index} role={run.role} />;
      default: {
        const unhandled: never = style;
        return unhandled;
      }
    }
  });
