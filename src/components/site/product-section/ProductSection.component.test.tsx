// Spec: design/specs/product-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {PRODUCT_CASES, PRODUCT_TAGLINE} from '@/content/productSection';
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
import {
  boxParts,
  displayBox,
  viewMore,
} from '../../../../test/component/displayBox';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
} from '@/components/ui/display-box/constants';
import {demoVideo} from '../../../../test/component/demoVideo';
import {
  card,
  caseDescription,
  caseText,
  expectPosition,
  mostMotionsDuring,
  nextArrow,
} from '../../../../test/component/productSection';
import {
  resizeToDesktop,
  resizeToWideDesktop,
} from '../../../../test/component/wideDesktop';
import {renderCarouselCards} from '../../../../test/component/carouselCards';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-5) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING, PRODUCT, FUTURE] = CARD_NAMES;

/** The caption under the demo video, as the spec writes it (CAP-1) */
const CAPTION =
  '*Product demo with real data, the Claude chat is translated into English and trimmed for speed';

const boxOf = (element: Element) => element.getBoundingClientRect();
const heightOf = (element: Element) => boxOf(element).height;

/** A description short enough for one line */
const SHORT_DESCRIPTION = 'Short';

/** A card on the page, which holds one case: a box named by its card's name */
const cardOnPage = (name: string) => displayBox(name).element() as HTMLElement;
const cardElements = () => CARD_NAMES.map(cardOnPage);

/** The section's boxes, in the order the page has them */
const regionsIn = (section: Element) =>
  Array.from(section.querySelectorAll('[role="region"]'));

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
        ...cardElements(),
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
      // Four cards and no more, in order
      expect(regionsIn(sectionOf(WORKBENCH))).toEqual(cardElements());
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

    it('product-section:R6 every card holds one case, and shows its whole drawing across the picture, with no peek, no arrow and no position on its seal strip', () => {
      for (const name of CARD_NAMES) {
        const [strip, picture] = boxParts(name);
        const shown = Array.from(
          picture.querySelectorAll('[role="img"]'),
        ).filter(drawing => drawing.getClientRects().length > 0);
        expect(shown).toHaveLength(1);
        const [drawing] = shown;
        expect(
          Math.abs(boxOf(drawing).left - boxOf(picture).left),
        ).toBeLessThan(1);
        expect(
          Math.abs(boxOf(drawing).width - boxOf(picture).width),
        ).toBeLessThan(1);
        for (const arrow of [PREVIOUS_CASE_LABEL, NEXT_CASE_LABEL]) {
          expect(
            displayBox(name)
              .getByRole('button', {name: arrow, includeHidden: true})
              .elements(),
          ).toHaveLength(0);
        }
        expect(strip.textContent).not.toMatch(/\d+ \/ \d+/);
      }
    });
  });

  describe('cards with three cases', () => {
    beforeEach(async () => {
      await renderCarouselCards();
    });

    it('product-section:CARD-6 product-section:CARD-6-1 product-section:CARD-6-2 a card is the same height whichever case it shows: on desktop and on a phone the height its own tallest text needs; on a wide desktop the two cards in a row are the same height, the height the tallest text in either card needs', async () => {
      // Design's second case has the long test description, and its third the short one
      const cardElement = card(DESIGN).element();
      const heightAtFirst = heightOf(cardElement);

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      expect(heightOf(cardElement)).toBe(heightAtFirst);
      // The tallest text fits inside the card, at its bottom
      const longTextHeight = heightOf(caseDescription(DESIGN));
      expect(boxOf(caseText(DESIGN)).bottom).toBeLessThanOrEqual(
        boxOf(cardElement).bottom,
      );
      expect(
        boxOf(cardElement).bottom - boxOf(caseText(DESIGN)).bottom,
      ).toBeLessThan(2);

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '3 / 3');
      expect(heightOf(cardElement)).toBe(heightAtFirst);
      // The short text is shorter than the tallest, yet the card keeps its height
      expect(heightOf(caseDescription(DESIGN))).toBeLessThan(longTextHeight);

      // With only short texts, Engineering needs less height than Design
      const engineering = card(ENGINEERING).element();
      for (const description of engineering.querySelectorAll('p')) {
        description.textContent = SHORT_DESCRIPTION;
      }
      await nextFrames(2);
      const engineeringAlone = heightOf(engineering);
      expect(engineeringAlone).toBeLessThan(heightAtFirst - 10);
      if (isPhone()) return;
      await resizeToWideDesktop();
      await nextFrames(1);
      // In one row, Engineering takes Design's height, and Design's is only
      // what its long text needs: on its own, at the top of its cell, it keeps it
      const rows = [
        [DESIGN, ENGINEERING],
        [PRODUCT, FUTURE],
      ];
      for (const [tallest, beside] of rows) {
        const rowHeight = heightOf(card(tallest).element());
        expect(heightOf(card(beside).element())).toBe(rowHeight);
        card(tallest).element().style.alignSelf = 'start';
        await nextFrames(2);
        expect(heightOf(card(tallest).element())).toBe(rowHeight);
        card(tallest).element().style.alignSelf = '';
      }
      await resizeToDesktop();
      await nextFrames(1);
      expect(heightOf(engineering)).toBe(engineeringAlone);
    });
  });
});
