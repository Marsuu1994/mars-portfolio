import {classNames} from '@/components/ui/classNames';
import {SKETCH} from '@/components/ui/sketch/sketchStyles';

/** Placeholder sketch: a crossed circle, only so a change of case shows. */
export const CrossedCircleSketch = () => (
  <>
    <circle
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      cx={200}
      cy={150}
      r={96}
    />
    <circle className={SKETCH.box} cx={200} cy={150} r={58} />
    <path className={SKETCH.line} d="M142 150H258M200 92V208" />
    <circle className={SKETCH.accent} cx={264} cy={96} r={7} />
  </>
);
