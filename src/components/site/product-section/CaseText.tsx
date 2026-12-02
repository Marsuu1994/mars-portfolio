import {BoxText} from '@/components/ui/display-box/BoxText';
import {classNames} from '@/components/ui/classNames';
import type {ProductCase} from '@/content/productSection';

interface CaseTextProps {
  productCase: ProductCase;
  /** Whether this is the case the card shows now */
  isCurrent: boolean;
}

/**
 * A case's text, in the card's display box. Every case's text sits in the
 * same place in the card, and only the current one shows, so the card's
 * height is that of its tallest text. A case has no detail page yet (#14),
 * so its View more shows the Coming soon banner.
 */
export const CaseText = ({
  productCase: {title, description},
  isCurrent,
}: CaseTextProps) => (
  <BoxText
    title={title}
    description={description}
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
