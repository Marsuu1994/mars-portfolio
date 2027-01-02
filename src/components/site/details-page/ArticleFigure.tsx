import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {ARTICLE_FRAME} from './constants';

interface ArticleFigureProps {
  /** The drawing, the picture or the video */
  children: ReactNode;
  /** The room between the frame and what it holds */
  frameClassName?: string;
  caption?: string;
}

/** A drawing, a picture or a video in an article: in a frame as wide as the text, its caption under it when it has one. */
export const ArticleFigure = ({
  children,
  frameClassName = '',
  caption,
}: ArticleFigureProps) => (
  <figure className="m-0 my-2">
    <div className={classNames(ARTICLE_FRAME, frameClassName)}>{children}</div>
    {caption && (
      <figcaption className="mt-3 text-center text-[13px] leading-normal text-ink-muted">
        {caption}
      </figcaption>
    )}
  </figure>
);
