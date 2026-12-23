import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import type {Drawing} from '@/content/drawings';
import type {WorkCaseId} from '@/content/workSection';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {HERO_CAP, HERO_WIDTH} from './constants';
import {heroWidthStyle} from './heroWidth';

interface DetailFigureProps {
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  drawingLabel: string;
  /** For a Work case, its stage, which sets how wide the drawing is on the home page */
  stage: WorkCaseId | undefined;
}

/**
 * The hero: the case's drawing, the one its box shows, framed and centred.
 * It is about as wide as on the home page, never taller than most of the
 * window. Fireworks keep off it on a phone.
 */
export const DetailFigure = ({
  drawing,
  drawingLabel,
  stage,
}: DetailFigureProps) => (
  <figure
    {...FIREWORKS_AVOID_PROPS}
    style={heroWidthStyle(stage)}
    className={classNames(
      // A frame with a hairline and soft corners, on the card's paper
      'm-0 overflow-hidden rounded-md border border-hairline bg-card p-5 max-phone:p-2',
      HERO_WIDTH,
      HERO_CAP,
    )}
  >
    <DrawingFigure drawing={drawing} label={drawingLabel} />
  </figure>
);
