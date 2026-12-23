/**
 * Section cards that hold three cases each, for the tests of a display box
 * with more than one case: no box on the site holds more than one now. Each is
 * a product section card, its own case first, then two test cases, one with a
 * description short enough for one line and one long enough to be cut, so
 * every card shows both.
 */
import {render} from 'vitest-browser-react';
import {SectionCards} from '@/components/site/product-section/SectionCards';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import type {DisplayCase} from '@/content/displayCase';
import {Drawing} from '@/content/drawings';
import {SECTION_CARDS} from '@/content/productSection';

export const SHORT_DESCRIPTION = 'A one-line description of this case';
/** Many times what two lines hold, whatever the width: it is cut, and shows that every case keeps the card's height */
export const LONG_DESCRIPTION = 'A longer description of this case. '.repeat(
  20,
);

/** A test case: its number in the card, and its description */
const testCase = (number: number, description: string): DisplayCase => ({
  slug: `test-case-${number}`,
  updated: '2026-12-20',
  title: `Case ${number}`,
  description,
  drawing: number === 2 ? Drawing.Portfolio : Drawing.LetsCook,
  drawingLabel: `Test case ${number}`,
});

/** Design and Product take the long description second, Engineering and Future third */
export const CAROUSEL_CARDS = SECTION_CARDS.map((card, index) => {
  const longFirst = index % 2 === 0;
  return {
    ...card,
    cases: [
      card.cases[0],
      testCase(2, longFirst ? LONG_DESCRIPTION : SHORT_DESCRIPTION),
      testCase(3, longFirst ? SHORT_DESCRIPTION : LONG_DESCRIPTION),
    ],
  };
});

/** The three-case cards, one to a row and two on a wide desktop, as the product section lays them out */
export const renderCarouselCards = () =>
  render(
    <ComingSoonBanner>
      <SectionCards cards={CAROUSEL_CARDS} />
    </ComingSoonBanner>,
  );
