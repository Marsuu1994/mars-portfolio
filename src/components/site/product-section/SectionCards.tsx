import {BoxGrid} from '@/components/ui/display-box/BoxGrid';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import type {SectionCard} from '@/content/productSection';
import {boxCasesOf} from '../sections/boxCases';

interface SectionCardsProps {
  cards: readonly SectionCard[];
}

/**
 * The section cards, one to a row, and two to a row on a wide desktop, where
 * the two in a row are the same height.
 */
export const SectionCards = ({cards}: SectionCardsProps) => (
  <BoxGrid>
    {cards.map(({id, name, cases}) => (
      <DisplayBox key={id} name={name} cases={boxCasesOf(cases)} />
    ))}
  </BoxGrid>
);
