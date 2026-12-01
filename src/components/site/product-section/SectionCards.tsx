'use client';

import {Toast} from '@/components/ui/toast/Toast';
import {useTimedToast} from '@/components/ui/toast/useTimedToast';
import type {SectionCard as SectionCardContent} from '@/content/productSection';
import {COMING_SOON_LABEL, COMING_SOON_MS} from './constants';
import {SectionCard} from './SectionCard';

interface SectionCardsProps {
  cards: readonly SectionCardContent[];
}

/**
 * The section cards, one to a row, and the one Coming soon banner they
 * share: a case's detail page doesn't exist yet (#14), so View more shows
 * the banner instead.
 */
export const SectionCards = ({cards}: SectionCardsProps) => {
  const {open, setOpen, show} = useTimedToast(COMING_SOON_MS);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
        {cards.map(card => (
          <SectionCard key={card.id} card={card} onViewMore={show} />
        ))}
      </div>
      <Toast
        message={COMING_SOON_LABEL}
        open={open}
        onOpenChange={setOpen}
        // Below the header, in the middle of the window's width
        positionClassName="top-[calc(72px+env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 max-phone:top-[calc(66px+env(safe-area-inset-top,0px))]"
      />
    </>
  );
};
