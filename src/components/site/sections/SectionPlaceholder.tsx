import type {Section} from '@/content/sections';
import {SectionShell} from './SectionShell';
import {SectionTitle} from './SectionTitle';

interface SectionPlaceholderProps {
  section: Section;
}

/** A section with only its title for now: as tall as its content, at least one window. */
export const SectionPlaceholder = ({section}: SectionPlaceholderProps) => (
  <SectionShell
    section={section}
    // At least one window tall, its title in the middle, with room for the header above it
    className="flex min-h-svh items-center pt-24 pb-16 max-phone:pt-[90px]"
  >
    <SectionTitle section={section} />
  </SectionShell>
);
