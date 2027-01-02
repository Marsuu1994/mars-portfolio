'use client';

import {useRef} from 'react';
import {classNames} from '@/components/ui/classNames';
import {useInWindowAndFocused} from '@/components/ui/useInWindowAndFocused';
import type {RoleWord} from '@/content/aboutSection';
import {
  PAUSED_LETTERS_CLASS,
  ROLE_WORDS_IN_VIEW_SHARE,
  ROLE_WORDS_LABEL,
} from './constants';
import {RolePlace, RoleWordText} from './RoleWordText';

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

  return (
    <ul
      ref={listRef}
      aria-label={ROLE_WORDS_LABEL}
      className={classNames(
        'm-0 list-none p-0 text-[15px] text-ink-soft',
        // Out of the window or unfocused, the rainbow and the grey wash stand where they are
        moving ? '' : PAUSED_LETTERS_CLASS,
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
          <RoleWordText parts={parts} place={RolePlace.Row} />
        </li>
      ))}
    </ul>
  );
};
