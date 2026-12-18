import {classNames} from '@/components/ui/classNames';

/**
 * Chase's octagon: four blades turning around a square hole, on a 24-unit
 * grid, each blade the one before it turned a quarter. Drawn in Chase's own
 * blue, the same in both themes.
 */
const BLADES = [
  '7.74,0 16.88,0 23.03,6.79 7.74,6.79',
  '24,7.74 24,16.88 17.21,23.03 17.21,7.74',
  '16.26,24 7.12,24 0.97,17.21 16.26,17.21',
  '0,16.26 0,7.12 6.79,0.97 6.79,16.26',
];

/** The Chase mark in the employer label, about as tall as the name beside it */
export const ChaseMark = () => (
  <svg
    viewBox="0 0 24 24"
    role="img"
    aria-label="Chase"
    className={classNames(
      // 22px square on desktop, 20px on a phone
      'size-[22px] shrink-0 max-phone:size-5',
      'fill-chase-blue',
    )}
  >
    {BLADES.map(points => (
      <polygon key={points} points={points} />
    ))}
  </svg>
);
