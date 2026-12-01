import {classNames} from '@/components/ui/classNames';
import {NEXT_CASE_LABEL, PREVIOUS_CASE_LABEL} from './constants';

export enum ArrowDirection {
  Previous = 'previous',
  Next = 'next',
}

const LABEL: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: PREVIOUS_CASE_LABEL,
  [ArrowDirection.Next]: NEXT_CASE_LABEL,
};

const CHEVRON_PATH: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: 'M7.5 2.5L4 6l3.5 3.5',
  [ArrowDirection.Next]: 'M4.5 2.5L8 6l-3.5 3.5',
};

/** The edge of the drawing area an arrow sits on */
const EDGE: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: 'left-0',
  [ArrowDirection.Next]: 'right-0',
};

interface CarouselArrowProps {
  direction: ArrowDirection;
  /** Whether there is a case to go to: an arrow that can't be used fades out */
  usable: boolean;
  onPress: () => void;
}

/**
 * The button to the previous or the next case of a section card: a strip at
 * one edge of the drawing area, as tall as the area and as wide as a peek,
 * with a chevron in its middle. Where a neighbouring case's drawing peeks in,
 * the strip lies over that peek; at a middle case the one on the left lies
 * over the current case's own drawing.
 */
export const CarouselArrow = ({
  direction,
  usable,
  onPress,
}: CarouselArrowProps) => (
  <button
    type="button"
    aria-label={LABEL[direction]}
    disabled={!usable}
    onClick={onPress}
    className={classNames(
      // As tall as the drawing area and as wide as a peek, at its edge
      EDGE[direction],
      'absolute inset-y-0 w-(--peek)',
      // A plain button, its chevron in the middle
      'grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-ink-soft',
      '[-webkit-tap-highlight-color:transparent]',
      // Tinted while pointed at (desktop only: `hover:`)
      'hover:bg-tint',
      // Fades over 0.2 s, and so does its tint
      'transition-[opacity,background-color] duration-200 ease-[ease]',
      // Gone, and out of reach, when there is no case to go to
      'disabled:pointer-events-none disabled:opacity-0',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink-soft',
    )}
  >
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="h-[19.6px] w-3.5 fill-none stroke-current stroke-[1.2] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      <path d={CHEVRON_PATH[direction]} />
    </svg>
  </button>
);
