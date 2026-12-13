import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import type {DrawingProps} from './drawingProps';

/** A drawing's canvas, in its own units, and what is drawn on it */
interface Canvas {
  width: number;
  height: number;
}

/** A second layout of the drawing, for a phone */
interface PhoneLayout extends Canvas {
  content: ReactNode;
}

interface DrawingFrameProps extends DrawingProps, Canvas {
  /** The drawing's shapes, on its canvas */
  children: ReactNode;
  /**
   * The same drawing laid out again for a phone's narrower width, when one
   * layout can't serve both: the phone shows it instead
   */
  phone?: PhoneLayout;
  /**
   * The drawing's still frame, for a drawing that moves: shown in its place
   * when the system asks for reduced motion
   */
  still?: ReactNode;
}

/** Every class a drawing's SVG has: as wide as its place, and as tall as its canvas makes it */
const SVG_CLASS_NAME = 'block h-auto w-full';

/**
 * The SVG every drawing is drawn in, the one place that sets what a drawing
 * is to a reader: an image with its label. A drawing's height comes from its
 * canvas alone. A drawing with a phone layout draws both, and the width
 * shows one; a drawing with a still frame draws both too, and reduced motion
 * shows the still one.
 */
export const DrawingFrame = ({
  label,
  width,
  height,
  children,
  phone,
  still,
}: DrawingFrameProps) => {
  const renderSvg = (
    {width: canvasWidth, height: canvasHeight}: Canvas,
    content: ReactNode,
    className: string,
  ) => (
    <svg
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
      role="img"
      aria-label={label}
      className={className}
    >
      {content}
    </svg>
  );

  if (still) {
    return (
      <>
        {renderSvg(
          {width, height},
          children,
          classNames(SVG_CLASS_NAME, 'motion-reduce:hidden'),
        )}
        {renderSvg(
          {width, height},
          still,
          classNames(SVG_CLASS_NAME, 'hidden motion-reduce:block'),
        )}
      </>
    );
  }
  if (!phone) return renderSvg({width, height}, children, SVG_CLASS_NAME);
  return (
    <>
      {renderSvg(
        {width, height},
        children,
        classNames(SVG_CLASS_NAME, 'max-phone:hidden'),
      )}
      {renderSvg(
        phone,
        phone.content,
        classNames(SVG_CLASS_NAME, 'hidden max-phone:block'),
      )}
    </>
  );
};
