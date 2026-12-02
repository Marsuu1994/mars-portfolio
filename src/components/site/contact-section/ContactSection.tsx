import {classNames} from '@/components/ui/classNames';
import type {ContactLine} from '@/content/contactSection';
import type {Section} from '@/content/sections';
import {SectionShell} from '../sections/SectionShell';
import {SectionHeading} from '../sections/SectionHeading';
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
 * other on a phone. Fireworks go off over it.
 */
export const ContactSection = ({
  section,
  tagline,
  lines,
}: ContactSectionProps) => (
  <SectionShell
    section={section}
    openToFireworks
    // At least 60% of the window tall, its content halfway down, with room for the header above it
    className="flex min-h-[60svh] items-center pt-24 pb-16 max-phone:pt-[90px]"
  >
    <SectionHeading section={section} tagline={tagline} />
    <ul
      aria-label={CONTACT_LINES_LABEL}
      className={classNames(
        // A bare list, below the tagline
        'm-0 mt-8 list-none p-0 max-phone:mt-7',
        // Desktop: the lines side by side in one row
        'flex flex-wrap gap-x-10 gap-y-3',
        // Phone: one line under the other
        'max-phone:flex-col max-phone:gap-[18px]',
      )}
    >
      {lines.map(line => (
        <ContactLineItem key={line.id} line={line} />
      ))}
    </ul>
  </SectionShell>
);
