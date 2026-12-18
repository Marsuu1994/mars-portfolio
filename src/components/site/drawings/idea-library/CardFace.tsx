import {DRAWING_PEN} from '../common/drawingPen';
import {CARD, CARD_NUMBER, CARD_NUMBER_PLACE, CARD_TAG} from './geometry';
import {Shape} from '../common/Shape';

interface CardFaceProps {
  /** Whether Claude has written its number and tagged it, as the still frame shows it */
  written: boolean;
}

/**
 * The card's face, about its middle: lines standing in for its text, and,
 * once written, its number and its red tag. While the drawing plays, the
 * number and the tag show over it on their own.
 */
export const CardFace = ({written}: CardFaceProps) => (
  <>
    <Shape
      as="rect"
      pen={DRAWING_PEN.fineBox}
      x={-CARD.width / 2}
      y={-CARD.height / 2}
      width={CARD.width}
      height={CARD.height}
    />
    {written && (
      <>
        <rect className={DRAWING_PEN.accent} {...CARD_TAG} />
        <text className={DRAWING_PEN.label} {...CARD_NUMBER_PLACE}>
          {CARD_NUMBER}
        </text>
      </>
    )}
    <path className={DRAWING_PEN.quietLine} d="M-38 0H38M-38 12H28M-38 24H6" />
  </>
);
