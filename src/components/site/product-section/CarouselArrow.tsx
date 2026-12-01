import {classNames} from '@/components/ui/classNames';
import {NEXT_CASE_LABEL, PREVIOUS_CASE_LABEL} from './constants';

export enum ArrowDirection {
  Previous = 'previous',
  Next = 'next',
}

/** How an arrow is drawn */
export enum ArrowShape {
  /** The whole peek: a strip as tall as the drawing area, its chevron in the middle */
  Peek = 'peek',
  /** A chevron with nothing behind it, over the drawing's left edge */
  BareChevron = 'bare-chevron',
}

const LABEL: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: PREVIOUS_CASE_LABEL,
  [ArrowDirection.Next]: NEXT_CASE_LABEL,
};

const CHEVRON_PATH: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: 'M7.5 2.5L4 6l3.5 3.5',
  [ArrowDirection.Next]: 'M4.5 2.5L8 6l-3.5 3.5',
};

/** The edge of the drawing area a peek sits on */
const PEEK_EDGE: Record<ArrowDirection, string> = {
  [ArrowDirection.Previous]: 'left-0',
  [ArrowDirection.Next]: 'right-0',
};

const SHAPE_CLASS: Record<ArrowShape, string> = {
  // As tall as the drawing area and as wide as the peek; tinted while pointed at (desktop only: `hover:`)
  [ArrowShape.Peek]: 'inset-y-0 w-(--peek) hover:bg-tint',
  // Drawn 28px at mid-height, with a 44px press area around it
  [ArrowShape.BareChevron]:
    "top-1/2 left-2 size-7 -translate-y-1/2 rounded-full before:absolute before:-inset-2 before:content-['']",
};

interface CarouselArrowProps {
  direction: ArrowDirection;
  shape: ArrowShape;
  /** Whether there is a case to go to: an arrow that can't be used fades out */
  usable: boolean;
  onPress: () => void;
}

/** The button to the previous or the next case of a section card. */
export const CarouselArrow = ({
  direction,
  shape,
  usable,
  onPress,
}: CarouselArrowProps) => (
  <button
    type="button"
    aria-label={LABEL[direction]}
    disabled={!usable}
    onClick={onPress}
    className={classNames(
      SHAPE_CLASS[shape],
      shape === ArrowShape.Peek ? PEEK_EDGE[direction] : '',
      // A plain button over the drawing area, its chevron in the middle
      'absolute grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-ink-soft',
      '[-webkit-tap-highlight-color:transparent]',
      // Fades over 0.2 s, and so does the peek's tint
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
