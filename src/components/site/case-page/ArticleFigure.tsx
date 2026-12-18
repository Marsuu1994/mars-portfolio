import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';

interface ArticleFigureProps {
  /** The drawing or the picture */
  children: ReactNode;
  caption: string;
  /** A drawing sits on the card's paper with room around it; a picture fills its frame */
  isDrawing: boolean;
}

/**
 * A drawing or a picture in an article, in a frame as wide as the text, with
 * its caption under it. Fireworks keep off it on a phone.
 */
export const ArticleFigure = ({
  children,
  caption,
  isDrawing,
}: ArticleFigureProps) => (
  <figure {...FIREWORKS_AVOID_PROPS} className="m-0">
    <div
      className={classNames(
        // A frame with a hairline and soft corners
        'overflow-hidden rounded-md border border-hairline',
        isDrawing ? 'bg-card p-5 max-phone:p-2' : 'bg-wash',
      )}
    >
      {children}
    </div>
    <figcaption className="mt-3 text-center font-sans text-[13.5px] leading-[1.5] text-ink-muted">
      {caption}
    </figcaption>
  </figure>
);
