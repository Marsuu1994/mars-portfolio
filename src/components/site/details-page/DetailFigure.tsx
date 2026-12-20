import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import type {Drawing} from '@/content/drawings';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {HERO_CAP} from './constants';

interface DetailFigureProps {
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  drawingLabel: string;
}

/**
 * The case's drawing, the one its box shows, in a frame as wide as the text,
 * never taller than most of the window. Fireworks keep off it on a phone.
 */
export const DetailFigure = ({drawing, drawingLabel}: DetailFigureProps) => (
  <figure
    {...FIREWORKS_AVOID_PROPS}
    className={classNames(
      // A frame with a hairline and soft corners, on the card's paper
      'm-0 overflow-hidden rounded-md border border-hairline bg-card p-5 max-phone:p-2',
      HERO_CAP,
    )}
  >
    <DrawingFigure drawing={drawing} label={drawingLabel} />
  </figure>
);
