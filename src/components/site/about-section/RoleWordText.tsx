import {Fragment} from 'react';
import {classNames} from '@/components/ui/classNames';
import {
  RoleLettering,
  type RolePart,
  type RoleWord,
} from '@/content/aboutSection';

/** Each lettering's face, size and colour (spec ROLE-1; the mockup's notes) */
const LETTERING_CLASSES: Record<RoleLettering, string> = {
  // Monocraft at 18px: a pixel of it lands on two screen pixels and stays crisp
  [RoleLettering.Pixel]: 'font-pixel text-[18px] leading-none text-ink',
  [RoleLettering.Plain]: 'font-light leading-[1.3] text-ink-soft',
  [RoleLettering.Carved]:
    'guide-lines font-carved text-[1.08em] leading-none font-medium tracking-[0.04em] text-ink',
  [RoleLettering.Washed]:
    'inline-block font-sans text-[1.05em] leading-[1.3] font-[650] grey-wash animate-grey-wash',
  [RoleLettering.Gilded]:
    'font-elegant text-[1.24em] leading-[1.1] font-semibold tracking-[0.01em] italic text-gold',
  [RoleLettering.Rainbow]:
    'font-bold leading-[1.3] tracking-[0.04em] text-rainbow animate-rainbow-flow',
};

/** Where a role word stands, which sets the room round its letters */
export enum RolePlace {
  /** In About's row of role words */
  Row = 'row',
  /** In a sentence, with words right before and after it */
  Sentence = 'sentence',
}

/** The room a lettering needs on its left and right, for those that need some */
const SPACING_CLASSES: Record<
  RolePlace,
  Partial<Record<RoleLettering, string>>
> = {
  [RolePlace.Row]: {
    // A little room on the left, so the guide lines stop short of the word before;
    // the tracking's last step taken back on the right
    [RoleLettering.Carved]: 'ml-[0.1em] -mr-[0.04em]',
  },
  [RolePlace.Sentence]: {
    // The pixel letters' own left edge sits close to the word before
    [RoleLettering.Pixel]: 'ml-[0.12em]',
    // The guide lines end before the words on either side
    [RoleLettering.Carved]:
      'mr-[0.08em] ml-[0.12em] [--guide-reach-left:0.1em] [--guide-reach-right:0.06em]',
  },
};

interface RoleWordTextProps {
  parts: RoleWord;
  place: RolePlace;
}

/** A role word's letters: each part in its own lettering, a space between two. */
export const RoleWordText = ({parts, place}: RoleWordTextProps) =>
  parts.map(({text, lettering}: RolePart, index) => (
    <Fragment key={text}>
      {index > 0 && ' '}
      <span
        className={classNames(
          LETTERING_CLASSES[lettering],
          SPACING_CLASSES[place][lettering] ?? '',
        )}
      >
        {text}
      </span>
    </Fragment>
  ));
