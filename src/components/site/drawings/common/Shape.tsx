import type {SVGProps} from 'react';
import {classNames} from '@/components/ui/classNames';
import {HALO_STROKE_CLASS, type Pen, haloStrokes} from './firmLine';

/** The SVG shapes a pen can draw */
type ShapeTag =
  'path' | 'rect' | 'circle' | 'ellipse' | 'line' | 'polyline' | 'polygon';

interface ShapeProps extends Omit<SVGProps<SVGElement>, 'className' | 'ref'> {
  /** Which SVG shape it is */
  as: ShapeTag;
  /** The pen entry it is drawn with */
  pen: Pen;
}

/**
 * One shape of a drawing, drawn with a pen entry. A firm pen's shape gets
 * its gold halo: eight strokes of the same shape under it, each a little
 * wider and fainter than the last, so the gold fades from its edge out. The
 * halo is drawn rather than blurred, since an SVG filter on each shape
 * keeps a picture of it in memory in WebKit, and on an iPhone the page ran
 * out of memory (`src/components/site/drawings/README.md › Lines`).
 */
export const Shape = ({as: Tag, pen, ...geometry}: ShapeProps) => {
  if (typeof pen === 'string') return <Tag className={pen} {...geometry} />;
  const {paint, strokeWidth, shape} = pen;
  return (
    <>
      {haloStrokes(pen).map(({strokeWidth: haloWidth, opacity}) => (
        <Tag
          key={haloWidth}
          {...geometry}
          className={classNames(HALO_STROKE_CLASS, shape)}
          strokeWidth={haloWidth}
          strokeOpacity={opacity}
        />
      ))}
      <Tag
        {...geometry}
        className={classNames(paint, shape)}
        strokeWidth={strokeWidth || undefined}
      />
    </>
  );
};
