import {classNames} from '../classNames';
import {BoxText} from './BoxText';

interface CaseTextProps {
  title: string;
  description: string;
  /** The case's own page, if it has one yet */
  href?: string;
  /** Whether this is the case the box shows now */
  isCurrent: boolean;
}

/**
 * A case's text, in a carousel's box. Every case's text sits in the same
 * place in the box, and only the current one shows, so the box's height is
 * that of its tallest text.
 */
export const CaseText = ({
  title,
  description,
  href,
  isCurrent,
}: CaseTextProps) => (
  <BoxText
    title={title}
    description={description}
    href={href}
    hidden={!isCurrent}
    className={classNames(
      'col-start-1 row-start-1',
      // Fades in over 0.25 s when its case becomes current, and out the same way
      isCurrent
        ? 'visible opacity-100 transition-opacity duration-250 ease-[ease]'
        : 'invisible opacity-0 [transition:opacity_0.25s_ease,visibility_0s_linear_0.25s]',
    )}
  />
);
