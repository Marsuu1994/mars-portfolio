import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';

interface SectionTitleProps {
  section: Section;
}

/** A section's title. */
export const SectionTitle = ({section: {title}}: SectionTitleProps) => (
  <h2
    className={classNames(
      'm-0 text-[clamp(28px,5vw,48px)] leading-[1.1] font-bold',
      'tracking-[-0.01em] text-balance text-ink',
    )}
  >
    {title}
  </h2>
);
