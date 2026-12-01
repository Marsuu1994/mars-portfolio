import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';

interface SectionShellProps {
  section: Section;
  /** The section's own height and the room above and below its content */
  className: string;
  /** How the section's content is laid out */
  contentClassName?: string;
  children: ReactNode;
}

/**
 * What every section of the home page shares: its address, its margins on
 * the sheet and on a phone, and the hairline between it and the section
 * above.
 */
export const SectionShell = ({
  section: {id},
  className,
  contentClassName = '',
  children,
}: SectionShellProps) => (
  <section
    id={id}
    className={classNames(
      className,
      // Margins at the sides, wider on the sheet
      'gutter-4 sheet:px-14',
      // A hairline between sections
      'border-t border-hairline first-of-type:border-t-0',
    )}
  >
    {/* On a phone, the content ends to the left of the rail (home spec SEC-6) */}
    <div className={classNames(contentClassName, 'w-full pr-8 sheet:pr-0')}>
      {children}
    </div>
  </section>
);
