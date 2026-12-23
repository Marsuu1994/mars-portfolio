import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {AUTHOR_NAME} from '../page-shell/constants';
import {AUTHOR_INITIAL} from './constants';
import {updatedLabel} from './updatedLabel';

interface DetailHeadProps {
  /** The name of the case's box, above the title */
  eyebrow: string;
  title: string;
  /** The line under the title: the case's description */
  description: string;
  /** The day the page was last updated, `YYYY-MM-DD` */
  updated: string;
}

/**
 * The top of a detail page: its box's name, its title, its description, and the
 * byline with who wrote it and when it was last updated. Fireworks keep off it on a phone.
 */
export const DetailHead = ({
  eyebrow,
  title,
  description,
  updated,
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
    <div
      className={classNames(
        // The avatar and the name in a row
        'mt-2 flex items-center gap-3 font-sans text-[14px]',
        // Between two hairlines
        'border-y border-hairline py-3',
      )}
    >
      <span
        aria-hidden="true"
        className={classNames(
          // A red circle
          'inline-flex size-8 items-center justify-center rounded-full bg-accent',
          // Its letter, in white
          'text-[14px] font-semibold text-on-accent',
        )}
      >
        {AUTHOR_INITIAL}
      </span>
      <span className="font-medium text-ink">{AUTHOR_NAME}</span>
      <span aria-hidden="true" className="text-ink-faint">
        ·
      </span>
      <span className="text-ink-muted">{updatedLabel(updated)}</span>
    </div>
  </header>
);
