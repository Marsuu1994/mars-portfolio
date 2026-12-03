// Spec: design/specs/product-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, page, userEvent} from 'vitest/browser';
import {PRODUCT_TAGLINE, SECTION_CARDS} from '@/content/productSection';
import {SECTIONS} from '@/content/sections';
import {
  expectMotion,
  isPhone,
  motionsOn,
  nextFrames,
  renderHomePage,
  resolveColour,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {banners, pressViewMore} from '../../../../test/component/displayBox';
import {cardLabel} from './constants';
import {demoVideo} from '../../../../test/component/demoVideo';
import {
  arrowIsShown,
  card,
  caseDescription,
  caseText,
  caseTitle,
  centreOffset,
  chevronDirection,
  drawingArea,
  drawingAreaSelector,
  drawingStrip,
  drawings,
  expectPosition,
  mostMotionsDuring,
  nextArrow,
  position,
  positionOf,
  previousArrow,
  restsOnCase,
  sealStrip,
  shownShare,
  trackStripScroll,
} from '../../../../test/component/productSection';
import {
  resizeToDesktop,
  resizeToWideDesktop,
} from '../../../../test/component/wideDesktop';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-5) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING] = CARD_NAMES;

/** The peek's share of the drawing area's width, as the spec writes it (DRAW-1) */
const PEEK_SHARE = 1 / 15;

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** The caption under the demo video, as the spec writes it (CAP-1) */
const CAPTION =
  '*Product demo with real data, the Claude chat is translated into English and trimmed for speed';

const boxOf = (element: Element) => element.getBoundingClientRect();
const backgroundOf = (element: Element) =>
  getComputedStyle(element).backgroundColor;
const opacityOf = (element: Element) => getComputedStyle(element).opacity;
const heightOf = (element: Element) => boxOf(element).height;

/** A description short enough for one line */
const SHORT_DESCRIPTION = 'Short';

const cardBoxes = () => CARD_NAMES.map(name => boxOf(card(name).element()));

/** The cards sit one to a row, top to bottom, all as wide as the first. */
const expectOneToARow = () => {
  const boxes = cardBoxes();
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    expect(boxes[i].left).toBe(boxes[0].left);
    expect(boxes[i].width).toBe(boxes[0].width);
  }
};

/** The scroll passed through places between where it started and `target`. */
const scrollsSmoothly = (samples: number[], target: number) =>
  samples.some(
    scrollLeft =>
      Math.abs(scrollLeft - samples[0]) > 2 &&
      Math.abs(scrollLeft - target) > 2,
  );

/** The scroll was only ever where it started or at `target`. */
const jumpsAtOnce = (samples: number[], target: number) =>
  samples.every(
    scrollLeft =>
      Math.abs(scrollLeft - samples[0]) <= 2 ||
      Math.abs(scrollLeft - target) <= 2,
  );

/**
 * A peek, like the arrow at a middle case, is the whole strip at one edge of
 * the drawing area, with a chevron in its middle that points the way it goes
 * (DRAW-2, DRAW-3).
 */
const expectStrip = (arrow: Element, area: Element, edge: 'left' | 'right') => {
  const arrowBox = boxOf(arrow);
  const areaBox = boxOf(area);
  expect(Math.abs(arrowBox.height - areaBox.height)).toBeLessThan(1.5);
  expect(Math.abs(arrowBox.width - areaBox.width * PEEK_SHARE)).toBeLessThan(
    1.5,
  );
  expect(Math.abs(arrowBox[edge] - areaBox[edge])).toBeLessThan(1.5);
  const chevron = arrow.querySelector('svg')!;
  const {sideways, upAndDown} = centreOffset(chevron, arrow);
  expect(sideways).toBeLessThan(1.5);
  expect(upAndDown).toBeLessThan(1.5);
  expect(chevronDirection(arrow)).toBe(edge);
};

describe('product section', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('SEC-4 the section shows its title, the tagline, the demo video, its caption and the four section cards, from top to bottom', () => {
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

    it('CAP-1 the caption reads its line with no break of its own: on one line on desktop, wrapping where it runs out of room on a phone', () => {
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

    it('SEC-5 MO-6 the cards sit in the order Design, Engineering, Product, Future, all four the same width: one to a row on desktop and on a phone, two to a row on a wide desktop; crossing 1440 changes it at once, with no motion', async () => {
      // Four cards and no more: each position on the page is one of theirs, in order
      const positions = page.getByText(/^\d+ \/ \d+$/).elements();
      expect(positions).toHaveLength(4);
      expect(positions).toEqual(
        CARD_NAMES.map(name => position(name).element()),
      );
      expectOneToARow();
      if (isPhone()) return;
      const motions = mostMotionsDuring(sectionOf(WORKBENCH), 1500);
      await resizeToWideDesktop();
      await nextFrames(1);
      // Design and Engineering in the first row, Product and Future in the second
      const [design, engineering, product, future] = cardBoxes();
      for (const [left, right] of [
        [design, engineering],
        [product, future],
      ]) {
        expect(right.top).toBe(left.top);
        expect(right.left).toBeGreaterThan(left.right);
      }
      expect(product.top).toBeGreaterThan(design.bottom);
      expect(product.left).toBe(design.left);
      for (const box of [engineering, product, future]) {
        expect(box.width).toBe(design.width);
      }
      await resizeToDesktop();
      await nextFrames(1);
      expectOneToARow();
      expect(await motions).toBe(0);
    });

    it('ST-1 DRAW-1 every card opens at its first case: its whole drawing shows, the next one peeks in on the right at about a fifteenth of the width, and nothing is on the left', () => {
      for (const name of CARD_NAMES) {
        expect(positionOf(name)).toBe('1 / 3');
        const area = drawingArea(name);
        const [first, second, third] = drawings(name);
        const areaBox = boxOf(area);
        expect(shownShare(first, area)).toBeCloseTo(1 - PEEK_SHARE, 2);
        expect(shownShare(second, area)).toBeCloseTo(PEEK_SHARE, 2);
        expect(boxOf(second).left).toBeGreaterThan(
          areaBox.left + areaBox.width / 2,
        );
        expect(shownShare(third, area)).toBe(0);
        expect(Math.abs(boxOf(first).left - areaBox.left)).toBeLessThan(1.5);
        expect(arrowIsShown(previousArrow(name).element())).toBe(false);
        expect(arrowIsShown(nextArrow(name).element())).toBe(true);
      }
    });

    it('ST-2 DRAW-3 SEAL-2 A1 A2 at a middle case the next drawing peeks on the right, and the arrow is a strip the size of a peek on the left, over the current drawing; it goes back a case, and the position follows', async () => {
      const positionBox = boxOf(position(DESIGN).element());
      const stripBox = boxOf(sealStrip(DESIGN));
      expect(stripBox.right - positionBox.right).toBeGreaterThanOrEqual(0);
      expect(stripBox.right - positionBox.right).toBeLessThan(20);

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      const area = drawingArea(DESIGN);
      const [first, second, third] = drawings(DESIGN);
      const areaBox = boxOf(area);
      expect(shownShare(first, area)).toBeLessThan(0.005);
      expect(shownShare(second, area)).toBeCloseTo(1 - PEEK_SHARE, 2);
      expect(shownShare(third, area)).toBeCloseTo(PEEK_SHARE, 2);
      expect(boxOf(third).left).toBeGreaterThan(
        areaBox.left + areaBox.width / 2,
      );

      const arrow = previousArrow(DESIGN).element();
      await expect.poll(() => opacityOf(arrow)).toBe('1');
      // A strip the size of a peek, with nothing of its own behind the chevron
      expectStrip(arrow, area, 'left');
      const {borderLeftWidth, borderRightWidth, boxShadow} =
        getComputedStyle(arrow);
      expect(backgroundOf(arrow)).toBe(TRANSPARENT);
      expect(parseFloat(borderLeftWidth)).toBe(0);
      expect(parseFloat(borderRightWidth)).toBe(0);
      expect(boxShadow).toBe('none');
      // It lies over the current drawing alone, so no drawing's edge crosses it
      const arrowBox = boxOf(arrow);
      const secondBox = boxOf(second);
      expect(secondBox.left).toBeLessThanOrEqual(arrowBox.left + 1.5);
      expect(secondBox.right).toBeGreaterThan(arrowBox.right);

      await userEvent.click(previousArrow(DESIGN));
      await expectPosition(DESIGN, '1 / 3');
    });

    it('ST-3 DRAW-2 A1 at the last case the previous drawing peeks in on the left and nothing is on the right; each peek is a strip with a chevron in its middle, pointing its way', async () => {
      const area = drawingArea(DESIGN);
      const next = nextArrow(DESIGN).element();
      expectStrip(next, area, 'right');

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '3 / 3');
      const [first, second, third] = drawings(DESIGN);
      const areaBox = boxOf(area);
      expect(shownShare(first, area)).toBeLessThan(0.005);
      expect(shownShare(third, area)).toBeCloseTo(1 - PEEK_SHARE, 2);
      expect(shownShare(second, area)).toBeCloseTo(PEEK_SHARE, 2);
      expect(boxOf(second).right).toBeLessThan(
        areaBox.left + areaBox.width / 2,
      );
      expect(Math.abs(boxOf(third).right - areaBox.right)).toBeLessThan(1.5);
      await expect.poll(() => arrowIsShown(next)).toBe(false);

      const previous = previousArrow(DESIGN).element();
      expectStrip(previous, area, 'left');
      await userEvent.click(previousArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
    });

    it('CARD-4 apart from View more, only the peek and the arrow change when pointed at: the seal strip, the drawing, the title and the description do not', async () => {
      const cardElement = card(DESIGN).element();
      const looks = () =>
        Array.from(cardElement.querySelectorAll('*')).map(element => {
          const {color, backgroundColor, opacity, textDecorationLine} =
            getComputedStyle(element);
          return {color, backgroundColor, opacity, textDecorationLine};
        });
      const atRest = looks();
      for (const part of [
        sealStrip(DESIGN),
        drawings(DESIGN)[0],
        caseTitle(DESIGN).element(),
        caseDescription(DESIGN),
      ]) {
        await userEvent.hover(part, {position: {x: 4, y: 4}});
        await nextFrames(10);
        expect(looks()).toEqual(atRest);
        expect(motionsOn(cardElement)).toEqual([]);
      }
      // The peek does change, on desktop (DRAW-4)
      if (!isPhone()) {
        await userEvent.hover(nextArrow(DESIGN));
        await expect.poll(() => looks()).not.toEqual(atRest);
      }
    });

    it('CARD-5 a card is the same height whichever case it shows: on desktop and on a phone the height its own tallest text needs; on a wide desktop the two cards in a row are the same height, the height the tallest text in either card needs', async () => {
      // Design's second case has the long description, and its first and third the short one
      const cardElement = card(DESIGN).element();
      const heightAtFirst = heightOf(cardElement);
      const shortTextHeight = heightOf(caseDescription(DESIGN));

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      expect(heightOf(cardElement)).toBe(heightAtFirst);
      // The tallest text: taller than the short one, and it fits inside the card
      expect(heightOf(caseDescription(DESIGN))).toBeGreaterThan(
        shortTextHeight,
      );
      expect(boxOf(caseText(DESIGN)).bottom).toBeLessThanOrEqual(
        boxOf(cardElement).bottom,
      );
      expect(
        boxOf(cardElement).bottom - boxOf(caseText(DESIGN)).bottom,
      ).toBeLessThan(2);

      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '3 / 3');
      expect(heightOf(cardElement)).toBe(heightAtFirst);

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
      // In one row, Engineering takes Design's height: what Design's long text needs
      const designHeight = heightOf(cardElement);
      expect(heightOf(engineering)).toBe(designHeight);
      expect(
        boxOf(cardElement).bottom - boxOf(caseText(DESIGN)).bottom,
      ).toBeLessThan(2);
      await resizeToDesktop();
      await nextFrames(1);
      expect(heightOf(engineering)).toBe(engineeringAlone);
    });

    it('TXT-5 the text is the current case: its title and its description change with the case', async () => {
      const [firstCase, secondCase, thirdCase] = SECTION_CARDS[0].cases;
      const expectTextOf = ({
        title,
        description,
      }: (typeof SECTION_CARDS)[number]['cases'][number]) => {
        expect(caseTitle(DESIGN).element().textContent).toBe(title);
        expect(caseDescription(DESIGN).textContent).toBe(description);
      };

      expectTextOf(firstCase);
      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      expectTextOf(secondCase);
      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '3 / 3');
      expectTextOf(thirdCase);
    });

    it('TXT-6 View more on every card shows the Coming soon banner', async () => {
      for (const name of CARD_NAMES) {
        pressViewMore(cardLabel(name));
        await expect.poll(() => banners().length).toBe(1);
        await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      }
    });

    it('DRAW-4 MO-3 A6 pointing at a peek, or at the arrow at a middle case, darkens the whole strip a little over about 0.2 s on desktop, and changes nothing on a phone', async () => {
      /** Points at an arrow of the Design card, and asserts what its strip does. */
      const expectDarkensWhenPointedAt = async (arrowOf: typeof nextArrow) => {
        const strip = () => arrowOf(DESIGN).element();
        expect(backgroundOf(strip())).toBe(TRANSPARENT);
        // Watched from before the pointer arrives: the tint takes 0.2 s, and
        // could be over by the time a slow machine reports the hover
        const darkening = isPhone()
          ? null
          : expectMotion(strip, {name: 'background-color', duration: 200});
        await userEvent.hover(arrowOf(DESIGN));
        if (isPhone()) {
          await nextFrames(10);
          expect(backgroundOf(strip())).toBe(TRANSPARENT);
          expect(motionsOn(strip())).toEqual([]);
          return;
        }
        await darkening;
        await expect
          .poll(() => backgroundOf(strip()))
          .toBe(resolveColour('var(--tint)'));
      };
      // The peek on the right, at the first case
      await expectDarkensWhenPointedAt(nextArrow);
      // The arrow on the left, at a middle case
      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      await expect
        .poll(() => opacityOf(previousArrow(DESIGN).element()))
        .toBe('1');
      await expectDarkensWhenPointedAt(previousArrow);
    });

    it('MO-1 changing case scrolls the drawing area smoothly to the new drawing and fades the old text out and the new one in over about 0.25 s; then the card is as at rest, the same height', async () => {
      const cardElement = card(DESIGN).element();
      const heightAtRest = heightOf(cardElement);
      const oldText = caseText(DESIGN);
      const target = drawings(DESIGN)[1].offsetLeft;

      const tracking = trackStripScroll(DESIGN, 1200);
      (nextArrow(DESIGN).element() as HTMLElement).click();
      await expect
        .poll(() => [oldText, caseText(DESIGN)].map(text => motionsOn(text)), {
          interval: 16,
          timeout: 2000,
        })
        .toEqual([
          expect.arrayContaining([{name: 'opacity', duration: 250}]),
          expect.arrayContaining([{name: 'opacity', duration: 250}]),
        ]);
      expect(caseText(DESIGN)).not.toBe(oldText);
      expect(scrollsSmoothly(await tracking, target)).toBe(true);

      await expectPosition(DESIGN, '2 / 3');
      await expect
        .poll(() => cardElement.getAnimations({subtree: true}).length)
        .toBe(0);
      expect(opacityOf(caseText(DESIGN))).toBe('1');
      expect(opacityOf(oldText)).toBe('0');
      expect(heightOf(cardElement)).toBe(heightAtRest);
    });

    it('MO-2 an arrow that can no longer be used fades out over about 0.2 s and can no longer be pressed, and fades back in the same way when it can be used again', async () => {
      const previous = () =>
        previousArrow(DESIGN).element() as HTMLButtonElement;
      const next = () => nextArrow(DESIGN).element() as HTMLButtonElement;
      const fade = {name: 'opacity', duration: 200};
      expect(previous().disabled).toBe(true);

      // To the second case: the arrow on the left fades in
      next().click();
      await expectMotion(previous, fade);
      await expectPosition(DESIGN, '2 / 3');
      await expect.poll(() => opacityOf(previous())).toBe('1');
      expect(previous().disabled).toBe(false);

      // To the last case: the chevron on the right fades out
      next().click();
      await expectMotion(next, fade);
      await expectPosition(DESIGN, '3 / 3');
      await expect.poll(() => opacityOf(next())).toBe('0');
      expect(next().disabled).toBe(true);
      expect(getComputedStyle(next()).pointerEvents).toBe('none');

      // Back to the second: the chevron on the right fades in again
      previous().click();
      await expectMotion(next, fade);
      await expectPosition(DESIGN, '2 / 3');
      await expect.poll(() => opacityOf(next())).toBe('1');

      // Back to the first: the arrow on the left fades out
      previous().click();
      await expectMotion(previous, fade);
      await expectPosition(DESIGN, '1 / 3');
      await expect.poll(() => opacityOf(previous())).toBe('0');
      expect(previous().disabled).toBe(true);
      expect(getComputedStyle(previous()).pointerEvents).toBe('none');
    });

    it('A3 R2 a swipe to the left shows the next case and one to the right the previous, and a swipe always stops on a case, never between two', async () => {
      const source = isPhone() ? 'touch' : 'mouse';
      const area = drawingAreaSelector(DESIGN);
      const [first, second] = drawings(DESIGN);
      const caseStep = second.offsetLeft - first.offsetLeft;
      drawingArea(DESIGN).scrollIntoView({
        block: 'center',
        behavior: 'instant',
      });
      await nextFrames(4);

      await commands.swipeSideways(area, caseStep * 0.6, source);
      await expectPosition(DESIGN, '2 / 3');
      await commands.swipeSideways(area, -caseStep * 0.6, source);
      await expectPosition(DESIGN, '1 / 3');

      // A swipe too short to reach the next case settles back on this one
      await commands.swipeSideways(area, caseStep * 0.25, source);
      await nextFrames(4);
      await expectPosition(DESIGN, '1 / 3');
      await expect.poll(() => drawingStrip(DESIGN).scrollLeft).toBe(0);

      // A swipe past halfway to the next case settles on the next one
      await commands.swipeSideways(area, caseStep * 0.7, source);
      await expectPosition(DESIGN, '2 / 3');
      // The last pixel of the settle can come a few frames after the position changes
      await expect
        .poll(() => drawingStrip(DESIGN).scrollLeft)
        .toBe(second.offsetLeft);
    });

    it('A4 R2 R3 R4 the arrow keys change the case of the card whose drawing area has keyboard focus, one case a press, do nothing past either end, and leave the other cards where they were', async () => {
      drawings(ENGINEERING)[0].focus();
      await userEvent.keyboard('{ArrowLeft}');
      await nextFrames(10);
      expect(positionOf(ENGINEERING)).toBe('1 / 3');
      expect(restsOnCase(ENGINEERING, 0)).toBe(true);

      await userEvent.keyboard('{ArrowRight}');
      await expectPosition(ENGINEERING, '2 / 3');
      for (const name of CARD_NAMES.filter(other => other !== ENGINEERING)) {
        expect(positionOf(name)).toBe('1 / 3');
        expect(restsOnCase(name, 0)).toBe(true);
      }

      await userEvent.keyboard('{ArrowRight}');
      await expectPosition(ENGINEERING, '3 / 3');
      await userEvent.keyboard('{ArrowRight}');
      await nextFrames(10);
      expect(positionOf(ENGINEERING)).toBe('3 / 3');
      expect(restsOnCase(ENGINEERING, 2)).toBe(true);

      await userEvent.keyboard('{ArrowLeft}');
      await expectPosition(ENGINEERING, '2 / 3');

      // With the focus on an arrow, which sits in the drawing area, the keys work the same
      (previousArrow(ENGINEERING).element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowLeft}');
      await expectPosition(ENGINEERING, '1 / 3');
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('MO-1 MO-2 MO-3 a change of case, an arrow going and coming back, and a peek darkening all happen at once', async () => {
      const cardElement = card(DESIGN).element();
      const next = () => nextArrow(DESIGN).element() as HTMLButtonElement;
      const previous = () =>
        previousArrow(DESIGN).element() as HTMLButtonElement;
      const [, second] = drawings(DESIGN);

      // MO-1, and MO-2 for the arrow on the left coming in
      let tracking = trackStripScroll(DESIGN, 400);
      let motions = mostMotionsDuring(cardElement, 400);
      next().click();
      expect(jumpsAtOnce(await tracking, second.offsetLeft)).toBe(true);
      expect(await motions).toBe(0);
      expect(positionOf(DESIGN)).toBe('2 / 3');
      expect(opacityOf(caseText(DESIGN))).toBe('1');
      expect(opacityOf(previous())).toBe('1');

      // MO-2 for the chevron on the right going
      tracking = trackStripScroll(DESIGN, 400);
      motions = mostMotionsDuring(cardElement, 400);
      next().click();
      await tracking;
      expect(await motions).toBe(0);
      expect(positionOf(DESIGN)).toBe('3 / 3');
      expect(opacityOf(next())).toBe('0');

      // MO-3
      if (!isPhone()) {
        motions = mostMotionsDuring(cardElement, 400);
        await userEvent.hover(previousArrow(DESIGN));
        await expect
          .poll(() => backgroundOf(previous()))
          .toBe(resolveColour('var(--tint)'));
        expect(await motions).toBe(0);
      }
    });
  });
});
