import type {CSSProperties} from 'react';
import type {BoxCase} from './boxCase';
import {BoxCarousel} from './BoxCarousel';
import {BoxFrame} from './BoxFrame';
import {BoxText} from './BoxText';

interface DisplayBoxProps {
  /** The box's name, on its seal strip */
  name: string;
  /** The box's accessible name, when it is shorter than the seal strip's: its name alone, by default */
  label?: string;
  /** What the box tells about, in the order it shows them: one case or more */
  cases: readonly BoxCase[];
  className?: string;
  /** Dynamic values the section sets on the box, such as its width as a CSS variable */
  style?: CSSProperties;
}

/**
 * A display box, the same in every section that shows one
 * (`design/specs/common/display-box.md`). A box with one case shows its whole
 * drawing and its text, and renders on the server; a box with more shows
 * them in a carousel, one at a time.
 */
export const DisplayBox = ({
  name,
  label = name,
  cases,
  className,
  style,
}: DisplayBoxProps) => {
  if (cases.length > 1)
    return (
      <BoxCarousel
        name={name}
        cases={cases}
        className={className}
        style={style}
      />
    );
  const [{drawing, title, description, href}] = cases;
  return (
    <BoxFrame
      name={name}
      label={label}
      picture={drawing}
      className={className}
      style={style}
    >
      <BoxText title={title} description={description} href={href} />
    </BoxFrame>
  );
};
