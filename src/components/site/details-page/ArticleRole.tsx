'use client';

import {useRef} from 'react';
import {classNames} from '@/components/ui/classNames';
import {useInWindowAndFocused} from '@/components/ui/useInWindowAndFocused';
import type {RoleWord} from '@/content/aboutSection';
import {cinzelFont} from '../about-section/cinzelFont';
import {
  PAUSED_LETTERS_CLASS,
  ROLE_WORDS_IN_VIEW_SHARE,
} from '../about-section/constants';
import {monocraftFont} from '../about-section/monocraftFont';
import {RolePlace, RoleWordText} from '../about-section/RoleWordText';

interface ArticleRoleProps {
  role: RoleWord;
}

/**
 * One of About's role words in a sentence, in the lettering About gives it.
 * Its rainbow or its grey wash moves only while it is in the window and the
 * window has focus.
 */
export const ArticleRole = ({role}: ArticleRoleProps) => {
  const roleRef = useRef<HTMLSpanElement>(null);
  // It moves from the moment the page opens, as About's do
  const moving = useInWindowAndFocused(roleRef, ROLE_WORDS_IN_VIEW_SHARE, true);

  return (
    <span
      ref={roleRef}
      className={classNames(
        monocraftFont.variable,
        cinzelFont.variable,
        moving ? '' : PAUSED_LETTERS_CLASS,
      )}
    >
      <RoleWordText parts={role} place={RolePlace.Sentence} />
    </span>
  );
};
