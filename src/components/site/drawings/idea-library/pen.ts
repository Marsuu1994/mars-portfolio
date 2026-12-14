import {DRAWING_PEN} from '../common/drawingPen';

/** What the Ideas Library drawing adds to the drawing pen (`DRAWING_PEN`) */
export const PEN = {
  /** The idea and the dot that comes back: red, with a soft red glow */
  idea: 'fill-accent',
  ideaGlow: 'fill-accent opacity-22',
  /** The red dashed outline that lights around the spine once it is found */
  foundOutline: 'fill-none stroke-accent stroke-1 [stroke-dasharray:2_2]',
  /** The gap the card was pulled out of, dashed with square ends, as the mockup draws it */
  gapOutline: `fill-none stroke-ink-faint stroke-1 ${DRAWING_PEN.dashed}`,
  /** The faint dashed line from the pulled-out card to me */
  wayBack:
    'fill-none stroke-ink-faint stroke-[0.8] [stroke-linecap:round] [stroke-dasharray:2_3]',
  /** What is typed into the search box */
  query: 'fill-ink-soft font-sans text-[10px]',
};
