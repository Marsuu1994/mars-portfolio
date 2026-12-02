import type {ContactLine} from '@/content/contactSection';
import type {Section} from '@/content/sections';
import {SectionShell} from '../sections/SectionShell';
import {SectionTitle} from '../sections/SectionTitle';
import {ContactLineItem} from './ContactLineItem';
import {CONTACT_LINES_LABEL} from './constants';

interface ContactSectionProps {
  section: Section;
  tagline: string;
  lines: readonly ContactLine[];
}

/**
 * The Contact section, the last on the home page: its title, its tagline,
 * and the ways to reach Mars, side by side on desktop and one under the
 * other on a phone.
 */
export const ContactSection = ({
  section,
  tagline,
  lines,
}: ContactSectionProps) => (
  <SectionShell
    section={section}
    // At least 60% of the window tall, its content halfway down, with room for the header above it
    className="flex min-h-[60svh] items-center pt-24 pb-16 max-phone:pt-[90px]"
  >
    <header>
      <SectionTitle section={section} />
      <p className="mt-1.5 mb-0 text-[15px] leading-[1.4] text-ink-muted">
        {tagline}
      </p>
    </header>
    <ul
      aria-label={CONTACT_LINES_LABEL}
      className="m-0 mt-8 flex list-none flex-wrap gap-x-10 gap-y-3 p-0 max-phone:mt-7 max-phone:flex-col max-phone:gap-[18px]"
    >
      {lines.map(line => (
        <ContactLineItem key={line.id} line={line} />
      ))}
    </ul>
  </SectionShell>
);
