import type {SectionCard as SectionCardContent} from '@/content/productSection';
import {SectionCard} from './SectionCard';

interface SectionCardsProps {
  cards: readonly SectionCardContent[];
}

/**
 * The section cards, one to a row, and two to a row on a wide desktop, where
 * the two in a row are the same height.
 */
export const SectionCards = ({cards}: SectionCardsProps) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 wide:grid-cols-2">
    {cards.map(card => (
      <SectionCard key={card.id} card={card} />
    ))}
  </div>
);
