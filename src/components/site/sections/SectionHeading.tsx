import type {ReactNode} from 'react';
import type {Section} from '@/content/sections';
import {SectionTitle} from './SectionTitle';

interface SectionHeadingProps {
  section: Section;
  /** The short line under the title */
  tagline: string;
  /** What the section shows at the right end of the title's line, if anything */
  titleEnd?: ReactNode;
}

/**
 * A section's title with its tagline below it, as the sections with content
 * open. What a section adds to the title's line sits at its right end, on the
 * title's baseline.
 */
export const SectionHeading = ({
  section,
  tagline,
  titleEnd,
}: SectionHeadingProps) => {
  const renderTitleLine = () =>
    titleEnd ? (
      <div className="flex items-baseline justify-between gap-4">
        <SectionTitle section={section} />
        {titleEnd}
      </div>
    ) : (
      <SectionTitle section={section} />
    );

  return (
    <header>
      {renderTitleLine()}
      <p className="mt-1.5 mb-0 text-[15px] leading-[1.4] text-ink-muted">
        {tagline}
      </p>
    </header>
  );
};
