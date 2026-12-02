import type {ReactNode} from 'react';
import {classNames} from '../classNames';

interface DisplayBoxProps {
  /** The box's name, on its seal strip */
  name: string;
  /** The box's accessible name */
  label: string;
  /** What kind of region the box is, when it is more than a box, such as a carousel */
  roleDescription?: string;
  /** What the section shows at the right end of the seal strip, if anything */
  sealEnd?: ReactNode;
  /** The middle of the box: the section's drawing */
  picture: ReactNode;
  /** The bottom of the box: its text (`BoxText`), or a stack of them */
  children: ReactNode;
  className?: string;
}

/**
 * A display box, the same in every section that shows one: the seal strip
 * with a red dot and the box's name, the picture, and the text, from top to
 * bottom (design/specs/common/display-box.md). The box itself doesn't change
 * when it is pointed at or pressed.
 */
export const DisplayBox = ({
  name,
  label,
  roleDescription,
  sealEnd,
  picture,
  children,
  className = '',
}: DisplayBoxProps) => (
  <div
    role="region"
    aria-roledescription={roleDescription}
    aria-label={label}
    className={classNames(
      className,
      'grid min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_1fr] rounded-[3px] border border-hairline bg-card text-ink',
    )}
  >
    <div
      className={classNames(
        'flex items-center gap-2 border-b border-hairline px-3.5 py-[9px]',
        // The box's name, as a mono label in capitals
        'font-mono text-[11px] leading-none font-medium tracking-[0.22em] text-ink-soft uppercase',
      )}
    >
      <span className="size-[7px] shrink-0 rounded-full bg-accent" />
      <span>{name}</span>
      {sealEnd}
    </div>
    <div className="min-w-0 border-b border-hairline">{picture}</div>
    {children}
  </div>
);
