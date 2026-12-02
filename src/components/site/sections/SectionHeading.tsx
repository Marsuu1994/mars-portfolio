import type {Section} from '@/content/sections';
import {SectionTitle} from './SectionTitle';

interface SectionHeadingProps {
  section: Section;
  /** The short line under the title */
  tagline: string;
}

/** A section's title with its tagline below it, as the sections with content open. */
export const SectionHeading = ({section, tagline}: SectionHeadingProps) => (
  <header>
    <SectionTitle section={section} />
    <p className="mt-1.5 mb-0 text-[15px] leading-[1.4] text-ink-muted">
      {tagline}
    </p>
  </header>
);
