'use client';

import {Fragment, useRef} from 'react';
import {classNames} from '@/components/ui/classNames';
import {useInWindowAndFocused} from '@/components/ui/useInWindowAndFocused';
import {
  RoleLettering,
  type RolePart,
  type RoleWord,
} from '@/content/aboutSection';
import {ROLE_WORDS_IN_VIEW_SHARE, ROLE_WORDS_LABEL} from './constants';

/** Each lettering's face, size and colour (spec ROLE-1; the mockup's notes) */
const LETTERING_CLASSES: Record<RoleLettering, string> = {
  // Monocraft at 18px: a pixel of it lands on two screen pixels and stays crisp
  [RoleLettering.Pixel]: 'font-pixel text-[18px] leading-none text-ink',
  [RoleLettering.Plain]: 'font-light leading-[1.3] text-ink-soft',
  // A little room on the left, so the guide lines stop short of the word before;
  // the tracking's last step taken back on the right
  [RoleLettering.Carved]:
    'guide-lines ml-[0.1em] -mr-[0.04em] font-carved text-[1.08em] leading-none font-medium tracking-[0.04em] text-ink',
  [RoleLettering.Washed]:
    'inline-block font-sans text-[1.05em] leading-[1.3] font-[650] grey-wash animate-grey-wash',
  [RoleLettering.Gilded]:
    'font-elegant text-[1.24em] leading-[1.1] font-semibold tracking-[0.01em] italic text-gold',
  [RoleLettering.Rainbow]:
    'font-bold leading-[1.3] tracking-[0.04em] text-rainbow animate-rainbow-flow',
};

interface RoleWordsProps {
  words: readonly RoleWord[];
}

/**
 * The role words: one line with a thin upright line between each two on
 * desktop, one to a line on a phone. A word set in a few letterings, such as
 * pragmatic perfectionist, has its parts side by side, a space between them.
 * The rainbow and the grey wash move only while the words are in the window
 * and the window has focus (spec MO-7).
 */
export const RoleWords = ({words}: RoleWordsProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  // They move from the moment the page opens (spec MO-1, MO-4), before the page knows where they are
  const moving = useInWindowAndFocused(listRef, ROLE_WORDS_IN_VIEW_SHARE, true);

  /** A part of a role word, in its own lettering */
  const renderPart = ({text, lettering}: RolePart, index: number) => (
    <Fragment key={text}>
      {index > 0 && ' '}
      <span className={LETTERING_CLASSES[lettering]}>{text}</span>
    </Fragment>
  );

  return (
    <ul
      ref={listRef}
      aria-label={ROLE_WORDS_LABEL}
      className={classNames(
        'm-0 list-none p-0 text-[15px] text-ink-soft',
        // Out of the window or unfocused, the rainbow and the grey wash stand where they are
        moving ? '' : '[&_*]:[animation-play-state:paused]',
        // Desktop: one centred line; phone: one centred word to a line
        'flex flex-wrap items-baseline justify-center',
        'max-phone:flex-col max-phone:items-center max-phone:gap-[7px]',
      )}
    >
      {words.map(parts => (
        <li
          key={parts.map(({text}) => text).join(' ')}
          className={classNames(
            // Each word's own leading sets its line's height, as the mockup draws it
            'leading-none whitespace-nowrap',
            // A thin upright line before every word but the first; a phone has none
            "phone:not-first:before:mx-[0.5em] phone:not-first:before:font-sans phone:not-first:before:text-[1rem] phone:not-first:before:font-light phone:not-first:before:text-ink-faint phone:not-first:before:content-['｜']",
          )}
        >
          {parts.map(renderPart)}
        </li>
      ))}
    </ul>
  );
};
