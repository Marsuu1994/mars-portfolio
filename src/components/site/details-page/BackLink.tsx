'use client';

import type {MouseEvent, ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import {
  askToReturnToSpot,
  isPlainClick,
  tabStorage,
} from '@/components/ui/spot-left/spotLeft';
import {HOME_PATH} from '../page-shell/constants';

interface BackLinkProps {
  /** The case's section on the home page, for a reader with no spot left */
  sectionHref: string;
  /** Its words after the arrow */
  children: ReactNode;
  /** Its size, and the room around it */
  className: string;
}

/**
 * The way back: to the spot the reader left on the home page, or, with none,
 * to the case's section. Its arrow sits apart from its words.
 */
export const BackLink = ({sectionHref, children, className}: BackLinkProps) => {
  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    const storage = tabStorage();
    // With a spot left, the link leads to the home page, which opens there
    // (OpenAtSpotLeft). With none, it leads to the case's section.
    const toSpot =
      isPlainClick(event.nativeEvent) &&
      storage !== null &&
      askToReturnToSpot(storage);
    event.currentTarget.href = toSpot ? HOME_PATH : sectionHref;
  };

  return (
    <a
      href={sectionHref}
      onClick={goBack}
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
};
