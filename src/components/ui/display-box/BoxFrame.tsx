import type {CSSProperties, ReactNode} from 'react';
import {classNames} from '../classNames';
import {FIREWORKS_AVOID_PROPS} from '../fireworks/constants';

interface BoxFrameProps {
  /** The box's name, on its seal strip */
  name: string;
  /** The box's accessible name */
  label: string;
  /** What kind of region the box is, when it is more than a box, such as a carousel */
  roleDescription?: string;
  /** What shows at the right end of the seal strip, if anything, such as a carousel's position */
  sealEnd?: ReactNode;
  /** The middle of the box: the current case's drawing */
  picture: ReactNode;
  /** The bottom of the box: its text (`BoxText`), or a stack of them */
  children: ReactNode;
  className?: string;
  /** Dynamic values the section sets on the box, such as its width as a CSS variable */
  style?: CSSProperties;
}

/**
 * The frame every display box is drawn in, with one case or a carousel of
 * them: the seal strip with a red dot and the box's name, the picture, and
 * the text, from top to bottom. The box itself doesn't change when it is
 * pointed at or pressed. On a phone, fireworks keep off it.
 */
export const BoxFrame = ({
  name,
  label,
  roleDescription,
  sealEnd,
  picture,
  children,
  className = '',
  style,
}: BoxFrameProps) => (
  <div
    {...FIREWORKS_AVOID_PROPS}
    role="region"
    aria-roledescription={roleDescription}
    aria-label={label}
    style={style}
    className={classNames(
      className,
      // Three parts, top to bottom; the text takes the height left
      'grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_1fr]',
      // A card on the sheet: its paper, a hairline edge and softly rounded corners
      'rounded-[3px] border border-hairline bg-card text-ink',
    )}
  >
    <div
      className={classNames(
        // A row across the top, a hairline below it, as tall as one line of the name and 9px above and below it
        'flex items-start gap-2 border-b border-hairline px-3.5 py-[6.5px]',
        // The box's name, as a mono label in capitals; a name too long for one line wraps, its lines apart
        'font-mono text-[11px] leading-[16px] font-medium tracking-[0.22em] text-ink-soft uppercase',
      )}
    >
      {/* Beside the name's first line, in its middle */}
      <span className="mt-[4.5px] size-[7px] shrink-0 rounded-full bg-accent" />
      <span>{name}</span>
      {sealEnd}
    </div>
    <div className="min-w-0 border-b border-hairline">{picture}</div>
    {children}
  </div>
);
