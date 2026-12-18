import type {CSSProperties} from 'react';
import {classNames} from '@/components/ui/classNames';

interface LevelArrowProps {
  /** The widths of the stage above it (`boxWidthStyle`), under whose box's middle it sits */
  upperBoxWidthStyle: CSSProperties;
}

/**
 * The thin red dashed arrow from one stage's box down to the next stage's
 * head, a bigger level. It is drawn, not pressed: it never moves and leads
 * nowhere. A phone shows it shorter: its drawing keeps its size and loses
 * the top of its shaft, so the line stays 1px and the head whole.
 */
export const LevelArrow = ({upperBoxWidthStyle}: LevelArrowProps) => (
  <svg
    viewBox="0 0 12 40"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    style={upperBoxWidthStyle}
    className={classNames(
      // Desktop: under the middle of the box above, half its width less half the arrow's own 12px
      'ml-[calc(var(--box-width)/2-6px)]',
      // A phone: the stages are centred, and so is the arrow
      'max-phone:ml-0',
      // 40px tall, 36px on a phone
      'block h-10 w-3 shrink-0 max-phone:h-9',
      // A 1px red line, dashed along its shaft
      'fill-none stroke-accent stroke-1 [stroke-linecap:round] [stroke-linejoin:round]',
    )}
  >
    <path className="[stroke-dasharray:3_3]" d="M6 2V36" />
    <path d="M2 31L6 37L10 31" />
  </svg>
);
