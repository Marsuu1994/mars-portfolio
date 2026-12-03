import type {CSSProperties} from 'react';
import {classNames} from '@/components/ui/classNames';

interface LevelArrowProps {
  /** The widths of the box above it (`boxWidthStyle`), under whose middle it sits on desktop */
  upperBoxWidthStyle: CSSProperties;
}

/**
 * The thin red dashed arrow from one case's box down to the next, bigger
 * level's. It is drawn, not pressed: it never moves and leads nowhere.
 */
export const LevelArrow = ({upperBoxWidthStyle}: LevelArrowProps) => (
  <svg
    viewBox="0 0 12 44"
    aria-hidden="true"
    style={upperBoxWidthStyle}
    className={classNames(
      // Under the middle of the box above: on desktop half its width, less half the arrow's own 12px; on a phone the column centres it, as it does the boxes
      'ml-[calc(var(--box-width)/2-6px)] max-phone:ml-0',
      'block h-11 w-3 max-phone:h-9',
      // A 1px red line, dashed along its shaft
      'fill-none stroke-accent stroke-1 [stroke-linecap:round] [stroke-linejoin:round]',
    )}
  >
    <path className="[stroke-dasharray:3_3]" d="M6 2V40" />
    <path d="M2 35L6 41L10 35" />
  </svg>
);
