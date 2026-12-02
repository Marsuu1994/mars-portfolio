import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {classNames} from '@/components/ui/classNames';
import {CrackedText} from '@/components/ui/cracked-text/CrackedText';
import {RoleLettering, type RoleWord} from '@/content/aboutSection';
import {ROLE_WORDS_LABEL} from './constants';

/** Each role word's face, size and colour (spec ROLE-1; the mockup's notes) */
const LETTERING_CLASSES: Record<RoleLettering, string> = {
  // Monocraft at 18px: a pixel of it lands on two screen pixels and stays crisp
  [RoleLettering.Pixel]: 'font-pixel text-[18px] leading-none text-ink',
  [RoleLettering.Cracked]: 'font-semibold leading-[1.3] tracking-[0.01em]',
  [RoleLettering.Plain]: 'font-light leading-[1.3] text-ink-soft',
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
 * desktop, one to a line on a phone. On a phone, fireworks keep off them.
 */
export const RoleWords = ({words}: RoleWordsProps) => {
  /** A word in its own lettering; the cracked one is drawn in shards */
  const renderWord = ({text, lettering}: RoleWord) =>
    lettering === RoleLettering.Cracked ? (
      <CrackedText text={text} className={LETTERING_CLASSES[lettering]} />
    ) : (
      <span className={LETTERING_CLASSES[lettering]}>{text}</span>
    );

  return (
    <ul
      {...FIREWORKS_AVOID_PROPS}
      aria-label={ROLE_WORDS_LABEL}
      className={classNames(
        'm-0 list-none p-0 text-[15px] text-ink-soft',
        // Desktop: one centred line; phone: one centred word to a line
        'flex flex-wrap items-baseline justify-center',
        'max-phone:flex-col max-phone:items-center max-phone:gap-[7px]',
      )}
    >
      {words.map(word => (
        <li
          key={word.text}
          className={classNames(
            // Each word's own leading sets its line's height, as the mockup draws it
            'leading-none whitespace-nowrap',
            // A thin upright line before every word but the first; a phone has none
            "phone:not-first:before:mx-[0.5em] phone:not-first:before:font-sans phone:not-first:before:text-[1rem] phone:not-first:before:font-light phone:not-first:before:text-ink-faint phone:not-first:before:content-['｜']",
          )}
        >
          {renderWord(word)}
        </li>
      ))}
    </ul>
  );
};
