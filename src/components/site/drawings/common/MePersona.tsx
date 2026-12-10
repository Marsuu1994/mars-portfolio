import {SKETCH} from './sketchStyles';

interface MePersonaProps {
  centreX: number;
  centreY: number;
  /** The circle's radius: the figure inside grows with it */
  radius: number;
}

/**
 * Me, the owner, as the drawings show me: a figure with a solid head and its
 * shoulders, in a quiet circle on the card's paper, so lines that reach it
 * stop at its edge.
 */
export const MePersona = ({centreX, centreY, radius}: MePersonaProps) => {
  // The figure's parts, as shares of the circle's radius
  const headY = centreY - radius * (7 / 22);
  const headRadius = radius * (5.8 / 22);
  const shoulderHalfWidth = radius * (10 / 22);
  const shoulderBottom = centreY + radius * (13 / 22);
  const shoulderTop = centreY + radius * (1.8 / 22);
  const left = centreX - shoulderHalfWidth;
  const right = centreX + shoulderHalfWidth;
  return (
    <>
      <circle className={SKETCH.paper} cx={centreX} cy={centreY} r={radius} />
      <circle
        className={SKETCH.quietLine}
        cx={centreX}
        cy={centreY}
        r={radius}
      />
      <circle className={SKETCH.solid} cx={centreX} cy={headY} r={headRadius} />
      <path
        className={SKETCH.fineLine}
        d={`M${left} ${shoulderBottom}Q${left} ${shoulderTop} ${centreX} ${shoulderTop}Q${right} ${shoulderTop} ${right} ${shoulderBottom}`}
      />
    </>
  );
};
