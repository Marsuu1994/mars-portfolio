import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';

interface SectionTitleProps {
  section: Section;
}

/** A section's title. On a phone, fireworks keep off it, unless its section is open to them. */
export const SectionTitle = ({section: {title}}: SectionTitleProps) => (
  <h2
    {...FIREWORKS_AVOID_PROPS}
    className={classNames(
      'm-0 text-[clamp(28px,5vw,48px)] leading-[1.1] font-bold',
      'tracking-[-0.01em] text-balance text-ink',
    )}
  >
    {title}
  </h2>
);
