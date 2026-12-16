import {AUTHOR_INITIAL, AUTHOR_NAME, readingTimeLabel} from './constants';

interface ArticleHeadProps {
  /** The name of the card or box the case is on, above the title */
  kicker: string;
  title: string;
  /** The line under the title: the case's description */
  lede: string;
  /** How long the body takes to read */
  minutes: number;
}

/**
 * The top of an article: its card's or box's name, its title, its lede, and the
 * byline with who wrote it and how long it takes to read.
 */
export const ArticleHead = ({
  kicker,
  title,
  lede,
  minutes,
}: ArticleHeadProps) => (
  <header className="flex flex-col gap-4">
    <p className="m-0 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
      <span className="size-1.5 rounded-full bg-accent" />
      {kicker}
    </p>
    <h1 className="m-0 font-serif text-[40px] leading-[1.15] font-semibold tracking-[-0.015em] text-ink max-phone:text-[30px]">
      {title}
    </h1>
    <p className="m-0 font-sans text-[20px] leading-[1.45] text-ink-muted max-phone:text-[17px]">
      {lede}
    </p>
    <div className="mt-2 flex items-center gap-3 border-y border-hairline py-3 font-sans text-[14px]">
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center rounded-full bg-accent text-[14px] font-semibold text-on-accent"
      >
        {AUTHOR_INITIAL}
      </span>
      <span className="font-medium text-ink">{AUTHOR_NAME}</span>
      <span aria-hidden="true" className="text-ink-faint">
        ·
      </span>
      <span className="text-ink-muted">{readingTimeLabel(minutes)}</span>
    </div>
  </header>
);
