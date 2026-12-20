import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {AUTHOR_INITIAL, AUTHOR_NAME} from './constants';

interface DetailHeadProps {
  /** The name of the case's box, above the title */
  eyebrow: string;
  title: string;
  /** The line under the title: the case's description */
  hook: string;
}

/**
 * The top of a detail page: its box's name, its title, its hook, and the
 * byline with who wrote it. Fireworks keep off it on a phone.
 */
export const DetailHead = ({eyebrow, title, hook}: DetailHeadProps) => (
  <header {...FIREWORKS_AVOID_PROPS} className="flex flex-col gap-4">
    <p className="m-0 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
      <span className="size-1.5 rounded-full bg-accent" />
      {eyebrow}
    </p>
    <h1 className="m-0 font-serif text-[40px] leading-[1.15] font-semibold tracking-[-0.015em] text-ink max-phone:text-[30px]">
      {title}
    </h1>
    <p className="m-0 font-sans text-[20px] leading-[1.45] text-ink-muted max-phone:text-[17px]">
      {hook}
    </p>
    <div className="mt-2 flex items-center gap-3 border-y border-hairline py-3 font-sans text-[14px]">
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center rounded-full bg-accent text-[14px] font-semibold text-on-accent"
      >
        {AUTHOR_INITIAL}
      </span>
      <span className="font-medium text-ink">{AUTHOR_NAME}</span>
    </div>
  </header>
);
