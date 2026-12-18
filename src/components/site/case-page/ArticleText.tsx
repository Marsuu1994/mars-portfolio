import {InlineStyle, inlineRuns} from './inlineRuns';

interface ArticleTextProps {
  /** A line of an article's text, with its `code` and **bold** marks */
  text: string;
}

/** How each kind of run is set */
const RUN_CLASS_NAME: Record<InlineStyle, string> = {
  [InlineStyle.Plain]: '',
  // A word of code: mono on a faint tint, a little smaller than the text around it
  [InlineStyle.Code]:
    'rounded-[3px] bg-tint px-[0.3em] py-[0.1em] font-mono text-[0.84em]',
  [InlineStyle.Bold]: 'font-semibold text-ink',
};

/** A line of an article's text, its marked words in code or in bold. */
export const ArticleText = ({text}: ArticleTextProps) =>
  inlineRuns(text).map(({style, text: runText}, index) => {
    switch (style) {
      case InlineStyle.Plain:
        return runText;
      case InlineStyle.Code:
        return (
          <code key={index} className={RUN_CLASS_NAME[style]}>
            {runText}
          </code>
        );
      case InlineStyle.Bold:
        return (
          <strong key={index} className={RUN_CLASS_NAME[style]}>
            {runText}
          </strong>
        );
      default: {
        const unhandled: never = style;
        throw new Error(`No style for ${String(unhandled)}`);
      }
    }
  });
