import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {readTimeLabel} from './readTimeLabel';
import {updatedLabel} from './updatedLabel';

interface DetailHeadProps {
  /** The name of the case's box, above the title */
  eyebrow: string;
  title: string;
  /** The line under the title: the case's description */
  description: string;
  /** The day the page was last updated, `YYYY-MM-DD` */
  updated: string;
  /** How many minutes the page's article takes to read, once it is written */
  minutes?: number;
}

/**
 * The top of a detail page: its box's name, its title, its description, and the
 * info line with how long its article takes to read and the day it was last
 * updated. Fireworks keep off it on a phone.
 */
export const DetailHead = ({
  eyebrow,
  title,
  description,
  updated,
  minutes,
}: DetailHeadProps) => (
  <header {...FIREWORKS_AVOID_PROPS} className="flex flex-col gap-4">
    <p
      className={classNames(
        // The red dot and the name side by side
        'm-0 inline-flex items-center gap-2',
        // Small spaced grey capitals
        'font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase',
      )}
    >
      <span className="size-1.5 rounded-full bg-accent" />
      {eyebrow}
    </p>
    <h1
      className={classNames(
        // The page's largest text, in the serif
        'm-0 font-serif leading-[1.15] font-semibold tracking-[-0.015em] text-ink',
        // 40px on desktop, 30px on a phone
        'text-[40px] max-phone:text-[30px]',
      )}
    >
      {title}
    </h1>
    <p
      className={classNames(
        'm-0 font-sans leading-[1.45] text-ink-muted',
        // 20px on desktop, 17px on a phone
        'text-[20px] max-phone:text-[17px]',
      )}
    >
      {description}
    </p>
    <p
      className={classNames(
        // One small grey line
        'm-0 mt-2 font-sans text-[14px] leading-normal text-ink-muted',
        // Between two hairlines
        'border-y border-hairline py-3',
      )}
    >
      {minutes && (
        <>
          {readTimeLabel(minutes)}
          <span className="mx-2 text-ink-faint">·</span>
        </>
      )}
      {updatedLabel(updated)}
    </p>
  </header>
);
