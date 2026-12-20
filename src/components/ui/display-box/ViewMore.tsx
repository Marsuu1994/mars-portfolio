'use client';

import type {MouseEvent} from 'react';
import {classNames} from '../classNames';
import {isPlainClick, rememberSpot, tabStorage} from '../spot-left/spotLeft';
import {useShowComingSoon} from './ComingSoonBanner';
import {VIEW_MORE_LABEL} from './constants';

interface ViewMoreProps {
  /** The thing's own page; with none yet, View more shows the Coming soon banner */
  href?: string;
  /** Whether the text it sits in is hidden, so it can't take keyboard focus */
  hidden?: boolean;
  /** Its words before the arrow: View more, or another link that looks the same, such as View all */
  label?: string;
}

const VIEW_MORE_CLASS_NAME = classNames(
  // A bare control, kept to one line at the end of the title's row
  'shrink-0 cursor-pointer border-0 bg-transparent p-0 whitespace-nowrap no-underline',
  // Small red text
  'text-[12px] leading-[1.3] tracking-[0.02em] text-accent-text',
  // Underlined at once while pointed at (desktop only: `hover:`)
  'hover:underline hover:underline-offset-3',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
);

/**
 * View more: a link to the thing's own page when it has one. The link keeps
 * the spot the reader leaves, so a way back can return to it. Until the
 * thing has a page, View more is a button that shows the Coming soon banner
 * and leaves the page where it is.
 * A section's own link to a page, such as View all, is a View more with its
 * own words.
 */
export const ViewMore = ({
  href,
  hidden = false,
  label = VIEW_MORE_LABEL,
}: ViewMoreProps) => {
  const showComingSoon = useShowComingSoon();
  // Only a click that leaves the home page in this tab leaves a spot
  const keepSpot = (event: MouseEvent<HTMLAnchorElement>) => {
    const storage = tabStorage();
    if (storage && isPlainClick(event.nativeEvent)) {
      rememberSpot(storage, window.scrollY);
    }
  };
  const tabIndex = hidden ? -1 : 0;
  const content = (
    <>
      {label} <span aria-hidden="true">→</span>
    </>
  );

  return href ? (
    <a
      href={href}
      tabIndex={tabIndex}
      onClick={keepSpot}
      className={VIEW_MORE_CLASS_NAME}
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={showComingSoon}
      className={VIEW_MORE_CLASS_NAME}
    >
      {content}
    </button>
  );
};
