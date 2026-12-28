import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';

interface ArticleFigureProps {
  /** The drawing or the picture */
  children: ReactNode;
  /** The room between the frame and what it holds */
  frameClassName?: string;
  caption?: string;
}

/** A drawing or a picture in an article: in a frame as wide as the text, its caption under it. */
export const ArticleFigure = ({
  children,
  frameClassName = '',
  caption,
}: ArticleFigureProps) => (
  <figure className="m-0 my-2">
    <div
      className={classNames(
        // A frame with a hairline and soft corners, on the card's paper, as the hero's
        'overflow-hidden rounded-md border border-hairline bg-card',
        frameClassName,
      )}
    >
      {children}
    </div>
    {caption && (
      <figcaption className="mt-3 text-center text-[13px] leading-normal text-ink-muted">
        {caption}
      </figcaption>
    )}
  </figure>
);
