import Image from 'next/image';
import {ARTICLE_PICTURE_WIDTH} from './constants';

interface ArticlePictureProps {
  src: string;
  /** Its size in pixels */
  width: number;
  height: number;
  alt: string;
}

/**
 * A photo or a screenshot in an article, as wide as the text, through the
 * image optimizer, so a screen gets no more pixels than it shows.
 */
export const ArticlePicture = ({
  src,
  width,
  height,
  alt,
}: ArticlePictureProps) => (
  <Image
    src={src}
    alt={alt}
    width={width}
    height={height}
    sizes={`(max-width: ${ARTICLE_PICTURE_WIDTH}px) 100vw, ${ARTICLE_PICTURE_WIDTH}px`}
    className="block h-auto w-full"
  />
);
