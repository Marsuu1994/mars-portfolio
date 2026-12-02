import type {SectionCard as SectionCardContent} from '@/content/productSection';
import {SectionCard} from './SectionCard';

interface SectionCardsProps {
  cards: readonly SectionCardContent[];
}

/** The section cards, one to a row. */
export const SectionCards = ({cards}: SectionCardsProps) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
    {cards.map(card => (
      <SectionCard key={card.id} card={card} />
    ))}
  </div>
);
