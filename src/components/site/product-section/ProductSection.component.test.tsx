// Spec: design/specs/product-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page} from 'vitest/browser';
import {
  PRODUCT_CASES,
  PRODUCT_TAGLINE,
  SECTION_CARDS,
  SectionCardId,
} from '@/content/productSection';
import {SECTIONS} from '@/content/sections';
import {
  expectOneToARow,
  expectTwoToARow,
  isPhone,
  nextFrames,
  renderHomePage,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {render} from 'vitest-browser-react';
import {
  boxDescription,
  boxParts,
  boxText,
  displayBox,
  viewMore,
} from '../../../../test/component/displayBox';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
} from '@/components/ui/display-box/constants';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {SectionCards} from './SectionCards';
import {demoVideo} from '../../../../test/component/demoVideo';
import {mostMotionsDuring} from '../../../../test/component/productSection';
import {
  resizeToDesktop,
  resizeToWideDesktop,
} from '../../../../test/component/wideDesktop';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-5) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING] = CARD_NAMES;

/** The caption under the demo video, as the spec writes it (CAP-1) */
const CAPTION =
  '*Product demo with real data, the Claude chat is translated into English and trimmed for speed';

const boxOf = (element: Element) => element.getBoundingClientRect();
const heightOf = (element: Element) => boxOf(element).height;

/** A description short enough for one line, and one long enough for two at every width */
const SHORT_DESCRIPTION = 'Short';
const LONG_DESCRIPTION =
  'A longer description, to make the card taller. Past two lines it is cut with an ellipsis, so it takes two lines and no more, however wide the card is on any screen';

/** A card, by its name: each holds one case, so the card is named by its name alone */
const card = (name: string) => displayBox(name);
const cardElements = () => CARD_NAMES.map(name => card(name).element());

describe('product section', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('product-section:SEC-4 the section shows its title, the tagline, the demo video, its caption and the four section cards, from top to bottom', () => {
      const parts = [
        sectionTitle(WORKBENCH).element(),
        page.getByText(PRODUCT_TAGLINE, {exact: true}).element(),
        demoVideo(),
        page.getByText(CAPTION, {exact: true}).element(),
        ...CARD_NAMES.map(name => card(name).element()),
      ];
      const section = sectionOf(WORKBENCH);
      for (const part of parts) expect(section.contains(part)).toBe(true);
      const boxes = parts.map(boxOf);
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
      }
    });

    it('product-section:CAP-1 product-section:CAP-1-1 product-section:CAP-1-2 the caption reads its line with no break of its own: on one line on desktop, wrapping where it runs out of room on a phone', () => {
      const caption = page.getByText(CAPTION, {exact: true}).element();
      expect(caption.textContent).toBe(CAPTION);
      const lineHeight = parseFloat(getComputedStyle(caption).lineHeight);
      const lines = Math.round(heightOf(caption) / lineHeight);
      if (isPhone()) {
        expect(lines).toBeGreaterThan(1);
      } else {
        expect(lines).toBe(1);
      }
      // It never runs past its own box
      expect(caption.scrollWidth).toBeLessThanOrEqual(caption.clientWidth);
      expect(boxOf(caption).right).toBeLessThanOrEqual(
        boxOf(demoVideo()).right + 0.5,
      );
    });

    it('product-section:SEC-5 product-section:SEC-5-1 product-section:SEC-5-2 product-section:MO-6 the cards sit in the order Design, Engineering, Product, Future, all four the same width: one to a row on desktop and on a phone, two to a row on a wide desktop; crossing 1440 changes it at once, with no motion', async () => {
      // Four cards and no more, in order down the page
      const cardsInSection =
        sectionOf(WORKBENCH).querySelectorAll('[role="region"]');
      expect(Array.from(cardsInSection)).toEqual(cardElements());
      expectOneToARow(cardElements());
      if (isPhone()) return;
      const motions = mostMotionsDuring(sectionOf(WORKBENCH), 1500);
      await resizeToWideDesktop();
      await nextFrames(1);
      // Design and Engineering in the first row, Product and Future in the second
      expectTwoToARow(cardElements());
      await resizeToDesktop();
      await nextFrames(1);
      expectOneToARow(cardElements());
      expect(await motions).toBe(0);
    });

    it('product-section:CARD-6 product-section:CARD-6-1 product-section:CARD-6-2 a card is as tall as its case needs: on desktop and on a phone its own case; on a wide desktop the two cards in a row are the same height, the height the taller of the two needs', async () => {
      // Each card's text fits inside it, at its bottom
      for (const name of CARD_NAMES) {
        const cardBox = boxOf(card(name).element());
        const textBox = boxOf(boxText(name));
        expect(textBox.bottom).toBeLessThanOrEqual(cardBox.bottom);
        expect(cardBox.bottom - textBox.bottom).toBeLessThan(2);
      }
      // With a longer description, Engineering needs more height, and takes it;
      // Design, beside it, keeps its own
      const design = card(DESIGN).element();
      const engineering = card(ENGINEERING).element();
      const designAlone = heightOf(design);
      boxDescription(ENGINEERING).textContent = SHORT_DESCRIPTION;
      await nextFrames(2);
      const engineeringShort = heightOf(engineering);
      boxDescription(ENGINEERING).textContent = LONG_DESCRIPTION;
      await nextFrames(2);
      const engineeringTaller = heightOf(engineering);
      expect(engineeringTaller).toBeGreaterThan(engineeringShort + 10);
      expect(heightOf(design)).toBe(designAlone);
      if (isPhone()) return;
      await resizeToWideDesktop();
      await nextFrames(1);
      // In one row, with Design's description short, Design takes
      // Engineering's height, and Engineering's is only what its own case
      // needs: on its own, at the top of its cell, it keeps it
      boxDescription(DESIGN).textContent = SHORT_DESCRIPTION;
      await nextFrames(2);
      const rowHeight = heightOf(engineering);
      expect(heightOf(design)).toBe(rowHeight);
      design.style.alignSelf = 'start';
      engineering.style.alignSelf = 'start';
      await nextFrames(2);
      expect(heightOf(engineering)).toBe(rowHeight);
      expect(heightOf(design)).toBeLessThan(rowHeight - 10);
      design.style.alignSelf = '';
      engineering.style.alignSelf = '';
      await resizeToDesktop();
      await nextFrames(1);
      expect(heightOf(design)).toBeLessThanOrEqual(designAlone);
      expect(heightOf(engineering)).toBe(engineeringTaller);
    });

    it('product-section:TXT-6 View more on every card is a link to its own case page', () => {
      for (const {card: sectionCard, productCase} of PRODUCT_CASES) {
        const more = viewMore(sectionCard.name);
        expect(more.tagName).toBe('A');
        expect(more.getAttribute('href')).toBe(productCase.href);
      }
      // Four cards, four pages
      const pages = PRODUCT_CASES.map(({productCase: {href}}) => href);
      expect(new Set(pages).size).toBe(CARD_NAMES.length);
    });
  });
  describe('a card with one case', () => {
    const ONE_CASE_CARD = 'One case';

    beforeEach(async () => {
      const [firstCase] = SECTION_CARDS[0].cases;
      await render(
        <ComingSoonBanner>
          <SectionCards
            cards={[
              {
                id: SectionCardId.Design,
                name: ONE_CASE_CARD,
                cases: [firstCase],
              },
            ]}
          />
        </ComingSoonBanner>,
      );
    });

    it('product-section:R6 a card with one case shows its whole drawing across the picture, with no peek, no arrow and no position on its seal strip', () => {
      const [strip, picture] = boxParts(ONE_CASE_CARD);
      const shown = Array.from(
        picture.querySelectorAll('svg[role="img"]'),
      ).filter(svg => svg.getClientRects().length > 0);
      expect(shown).toHaveLength(1);
      const [drawing] = shown;
      expect(Math.abs(boxOf(drawing).left - boxOf(picture).left)).toBeLessThan(
        1,
      );
      expect(
        Math.abs(boxOf(drawing).width - boxOf(picture).width),
      ).toBeLessThan(1);
      for (const arrow of [PREVIOUS_CASE_LABEL, NEXT_CASE_LABEL]) {
        expect(
          displayBox(ONE_CASE_CARD)
            .getByRole('button', {name: arrow, includeHidden: true})
            .elements(),
        ).toHaveLength(0);
      }
      expect(strip.textContent).not.toMatch(/\d+ \/ \d+/);
    });
  });
});
