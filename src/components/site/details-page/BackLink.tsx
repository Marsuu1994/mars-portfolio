import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';

interface BackLinkProps {
  /** The case's section on the home page */
  href: string;
  /** Its words after the arrow */
  children: ReactNode;
  /** Its size, and the room around it */
  className: string;
}

/** The way back to the case's section on the home page, its arrow apart from its words. */
export const BackLink = ({href, children, className}: BackLinkProps) => (
  <a
    href={href}
    className={classNames(
      FOCUS_RING,
      // As wide as its words, on one line
      'w-fit whitespace-nowrap no-underline',
      // Slightly heavy text
      'font-medium tracking-[0.01em]',
      // Quiet grey that darkens when pointed at (desktop only: `hover:`)
      'text-ink-muted hover:text-ink',
      className,
    )}
  >
    {/* Twice a space between the arrow and the words */}
    <span aria-hidden="true" className="mr-[7px]">
      ←
    </span>
    {children}
  </a>
);
