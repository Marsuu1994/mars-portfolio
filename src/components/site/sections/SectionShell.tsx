import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_OPEN_PROPS} from '@/components/ui/fireworks/constants';
import type {Section} from '@/content/sections';

interface SectionShellProps {
  section: Section;
  /** The section's own height and the room above and below its content */
  className: string;
  /** How the section's content is laid out */
  contentClassName?: string;
  /** Whether fireworks go off over the section's words (home spec FW-7) */
  openToFireworks?: boolean;
  children: ReactNode;
}

/**
 * What every section of the home page shares: its address, its margins on
 * the sheet and on a phone, the hairline between it and the section above,
 * and whether fireworks go off over it.
 */
export const SectionShell = ({
  section: {id},
  className,
  contentClassName = '',
  openToFireworks = false,
  children,
}: SectionShellProps) => (
  <section
    id={id}
    {...(openToFireworks ? FIREWORKS_OPEN_PROPS : {})}
    className={classNames(
      className,
      // Margins at the sides, wider on the sheet
      'gutter-4 sheet:px-14',
      // A hairline between sections
      'border-t border-hairline first-of-type:border-t-0',
    )}
  >
    <div className={classNames(contentClassName, 'w-full')}>{children}</div>
  </section>
);
