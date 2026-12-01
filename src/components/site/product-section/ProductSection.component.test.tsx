// Spec: design/specs/product-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {PRODUCT_TAGLINE, SECTION_CARDS} from '@/content/productSection';
import {SECTIONS} from '@/content/sections';
import {
  expectMotion,
  header,
  isPhone,
  motionsOn,
  nextFrames,
  rail,
  renderHomePage,
  resolveColour,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  arrowIsShown,
  card,
  cardSelector,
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
  wait,
} from '../../../../test/component/productSection';
import {ProductSection} from './ProductSection';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-3) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING] = CARD_NAMES;

/** The peek's share of the drawing area's width, as the spec writes it (DRAW-1) */
const PEEK_SHARE = 1 / 15;

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** The demo's placeholder, by what the spec says it reads (SEC-2) */
const demoPlaceholder = () => page.getByText('Demo', {exact: true});
/** View more on the case a card shows now */
const viewMore = (name: string) =>
  card(name).getByRole('button', {name: 'View more'});
/**
 * Presses View more at once, without the pointer moving there first, so the
 * test can time what follows from the press itself.
 */
const pressViewMore = (name: string) =>
  (viewMore(name).element() as HTMLElement).click();
/** The Coming soon banner, by what the spec says it reads (BAN-1) */
const banners = () =>
  page.getByText('Coming soon', {exact: true}).elements() as HTMLElement[];
/** The banner's box: what fades in and out */
const bannerBox = () => banners()[0].closest('li') as HTMLElement;

const boxOf = (element: Element) => element.getBoundingClientRect();
const backgroundOf = (element: Element) =>
  getComputedStyle(element).backgroundColor;
const opacityOf = (element: Element) => getComputedStyle(element).opacity;
const heightOf = (element: Element) => boxOf(element).height;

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
 * A peek is the whole strip at one edge of the drawing area, with a chevron
 * in its middle that points the way the peek goes (DRAW-2).
 */
const expectPeek = (arrow: Element, area: Element, edge: 'left' | 'right') => {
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

    it('SEC-1 the section shows its title, the tagline, the demo placeholder and the four section cards, from top to bottom', () => {
      const parts = [
        sectionTitle(WORKBENCH).element(),
        page.getByText(PRODUCT_TAGLINE, {exact: true}).element(),
        demoPlaceholder().element(),
        ...CARD_NAMES.map(name => card(name).element()),
      ];
      const section = sectionOf(WORKBENCH);
      for (const part of parts) expect(section.contains(part)).toBe(true);
      const boxes = parts.map(boxOf);
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
      }
    });

    it('SEC-2 the demo placeholder is a frame with a dashed edge that reads Demo: wider than tall on desktop, taller than wide on a phone', () => {
      const frame = demoPlaceholder().element();
      expect(frame.textContent).toBe('Demo');
      const {
        borderTopStyle,
        borderRightStyle,
        borderBottomStyle,
        borderLeftStyle,
        borderTopWidth,
      } = getComputedStyle(frame);
      expect([
        borderTopStyle,
        borderRightStyle,
        borderBottomStyle,
        borderLeftStyle,
      ]).toEqual(['dashed', 'dashed', 'dashed', 'dashed']);
      expect(parseFloat(borderTopWidth)).toBeGreaterThan(0);
      const {width, height} = boxOf(frame);
      if (isPhone()) {
        expect(height).toBeGreaterThan(width);
      } else {
        expect(width).toBeGreaterThan(height);
      }
    });

    it('SEC-3 the cards sit one to a row, in the order Design, Engineering, Product, Future', () => {
      const cards = CARD_NAMES.map(name => card(name).element());
      // Four cards and no more: each position on the page is one of theirs, in order
      const positions = page.getByText(/^\d+ \/ \d+$/).elements();
      expect(positions).toHaveLength(4);
      expect(positions).toEqual(
        CARD_NAMES.map(name => position(name).element()),
      );
      const boxes = cards.map(boxOf);
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
        expect(boxes[i].left).toBe(boxes[0].left);
        expect(boxes[i].width).toBe(boxes[0].width);
      }
    });

    it('SEC-4 the content sits across the sheet with equal margins on desktop, and clear of the rail on a phone', () => {
      const parts = [
        page.getByText(PRODUCT_TAGLINE, {exact: true}).element(),
        demoPlaceholder().element(),
        ...CARD_NAMES.map(name => card(name).element()),
      ];
      const {left: sectionLeft, right: sectionRight} = boxOf(
        sectionOf(WORKBENCH),
      );
      if (isPhone()) {
        const railLeft = boxOf(rail().element()).left;
        for (const part of parts) {
          expect(boxOf(part).right).toBeLessThanOrEqual(railLeft);
        }
        // The peek, the button at a card's right edge, is clear of it too
        for (const name of CARD_NAMES) {
          expect(boxOf(nextArrow(name).element()).right).toBeLessThanOrEqual(
            railLeft,
          );
        }
        return;
      }
      // The frame and the cards span the content's width; the tagline starts at its left
      const [tagline, ...blocks] = parts.map(boxOf);
      const leftMargin = tagline.left - sectionLeft;
      expect(leftMargin).toBeGreaterThan(0);
      for (const {left, right} of blocks) {
        expect(left - sectionLeft).toBe(leftMargin);
        expect(sectionRight - right).toBe(leftMargin);
      }
    });

    it('CARD-1 SEAL-1 a card is its seal strip, its drawing area and its text, from top to bottom; the strip shows a red dot, then the card name, on no red background', () => {
      const red = resolveColour('var(--accent)');
      for (const name of CARD_NAMES) {
        const strip = sealStrip(name);
        const [stripBox, areaBox, textBox] = [
          strip,
          drawingArea(name),
          caseText(name),
        ].map(boxOf);
        const cardBox = boxOf(card(name).element());
        expect(stripBox.top - cardBox.top).toBeLessThan(2);
        expect(areaBox.top).toBeGreaterThanOrEqual(stripBox.bottom - 0.5);
        expect(textBox.top).toBeGreaterThanOrEqual(areaBox.bottom - 0.5);
        expect(cardBox.bottom - textBox.bottom).toBeLessThan(2);

        const nameLabel = card(name).getByText(name, {exact: true}).element();
        expect(strip.contains(nameLabel)).toBe(true);
        const dot = strip.firstElementChild!;
        const dotBox = boxOf(dot);
        expect(backgroundOf(dot)).toBe(red);
        expect(dotBox.width).toBeGreaterThan(0);
        expect(dotBox.width).toBe(dotBox.height);
        expect(parseFloat(getComputedStyle(dot).borderRadius)).toBeGreaterThan(
          dotBox.width / 2 - 0.5,
        );
        expect(dotBox.left - stripBox.left).toBeLessThan(20);
        expect(boxOf(nameLabel).left).toBeGreaterThanOrEqual(dotBox.right);
        expect(backgroundOf(strip)).toBe(TRANSPARENT);
      }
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

    it('ST-2 DRAW-3 SEAL-2 A1 A2 at a middle case the next drawing peeks on the right, and a bare chevron sits over the left edge of the drawing, halfway up; it goes back a case, and the position follows', async () => {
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
      const {borderTopWidth, boxShadow} = getComputedStyle(arrow);
      expect(backgroundOf(arrow)).toBe(TRANSPARENT);
      expect(parseFloat(borderTopWidth)).toBe(0);
      expect(boxShadow).toBe('none');
      const arrowBox = boxOf(arrow);
      expect(arrowBox.left).toBeGreaterThanOrEqual(areaBox.left);
      expect(arrowBox.right - areaBox.left).toBeLessThan(areaBox.width / 4);
      expect(arrowBox.height).toBeLessThan(areaBox.height / 2);
      expect(centreOffset(arrow, area).upAndDown).toBeLessThan(1.5);
      expect(chevronDirection(arrow)).toBe('left');

      await userEvent.click(previousArrow(DESIGN));
      await expectPosition(DESIGN, '1 / 3');
    });

    it('ST-3 DRAW-2 A1 at the last case the previous drawing peeks in on the left and nothing is on the right; each peek is a strip with a chevron in its middle, pointing its way', async () => {
      const area = drawingArea(DESIGN);
      const next = nextArrow(DESIGN).element();
      expectPeek(next, area, 'right');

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
      expectPeek(previous, area, 'left');
      await userEvent.click(previousArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
    });

    it('CARD-2 R1 a card looks the same when pointed at or pressed, and its drawing, title and description lead nowhere', async () => {
      const cardElement = card(DESIGN).element();
      const look = () => {
        const {backgroundColor, borderTopColor, boxShadow, transform, opacity} =
          getComputedStyle(cardElement);
        const {width, height} = boxOf(cardElement);
        return {
          backgroundColor,
          borderTopColor,
          boxShadow,
          transform,
          opacity,
          width,
          height,
        };
      };
      const atRest = look();
      await userEvent.hover(caseDescription(DESIGN));
      await nextFrames(10);
      expect(look()).toEqual(atRest);
      expect(motionsOn(cardElement)).toEqual([]);
      await commands.holdPointer(`${cardSelector(DESIGN)} p >> nth=0`);
      await nextFrames(10);
      expect(look()).toEqual(atRest);
      await commands.releasePointer();

      for (const part of [
        drawings(DESIGN)[0],
        caseTitle(DESIGN).element(),
        caseDescription(DESIGN),
      ]) {
        await userEvent.click(part);
      }
      await nextFrames(10);
      expect(banners()).toHaveLength(0);
      expect(positionOf(DESIGN)).toBe('1 / 3');
      expect(restsOnCase(DESIGN, 0)).toBe(true);
    });

    it('CARD-3 a card is the same height whichever case it shows: the height its tallest text needs', async () => {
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
    });

    it('TXT-1 TXT-3 the text is the current case: its title on the left, View more at the right end of the same line as small red text followed by an arrow, and its description below', async () => {
      const [firstCase, secondCase] = SECTION_CARDS[0].cases;
      const expectTextOf = ({
        title,
        description,
      }: (typeof SECTION_CARDS)[number]['cases'][number]) => {
        const titleElement = caseTitle(DESIGN).element();
        const more = viewMore(DESIGN).element();
        const descriptionElement = caseDescription(DESIGN);
        expect(titleElement.textContent).toBe(title);
        expect(descriptionElement.textContent).toBe(description);

        const [textBox, titleBox, moreBox, descriptionBox] = [
          caseText(DESIGN),
          titleElement,
          more,
          descriptionElement,
        ].map(boxOf);
        expect(titleBox.left - textBox.left).toBeLessThan(20);
        expect(textBox.right - moreBox.right).toBeLessThan(20);
        expect(moreBox.left).toBeGreaterThanOrEqual(titleBox.right);
        // On the same line: one's middle is within the other's height
        expect(moreBox.top + moreBox.height / 2).toBeGreaterThan(titleBox.top);
        expect(moreBox.top + moreBox.height / 2).toBeLessThan(titleBox.bottom);
        expect(descriptionBox.top).toBeGreaterThanOrEqual(titleBox.bottom);

        expect(more.textContent).toBe('View more →');
        expect(getComputedStyle(more).color).toBe(
          resolveColour('var(--accent)'),
        );
        expect(parseFloat(getComputedStyle(more).fontSize)).toBeLessThan(
          parseFloat(getComputedStyle(titleElement).fontSize),
        );
      };

      expectTextOf(firstCase);
      await userEvent.click(nextArrow(DESIGN));
      await expectPosition(DESIGN, '2 / 3');
      expectTextOf(secondCase);
    });

    it('TXT-4 A7 pointing at View more underlines it on desktop, and changes nothing on a phone', async () => {
      const decoration = () =>
        getComputedStyle(viewMore(DESIGN).element()).textDecorationLine;
      expect(decoration()).toBe('none');
      await userEvent.hover(viewMore(DESIGN));
      if (isPhone()) {
        await nextFrames(10);
        expect(decoration()).toBe('none');
        return;
      }
      await expect.poll(decoration).toBe('underline');
    });

    it('DRAW-4 MO-3 A6 pointing at a peek darkens the whole strip a little over about 0.2 s on desktop, and changes nothing on a phone', async () => {
      const peek = () => nextArrow(DESIGN).element();
      expect(backgroundOf(peek())).toBe(TRANSPARENT);
      // Watched from before the pointer arrives: the tint takes 0.2 s, and
      // could be over by the time a slow machine reports the hover
      const darkening = isPhone()
        ? null
        : expectMotion(peek, {name: 'background-color', duration: 200});
      await userEvent.hover(nextArrow(DESIGN));
      if (isPhone()) {
        await nextFrames(10);
        expect(backgroundOf(peek())).toBe(TRANSPARENT);
        expect(motionsOn(peek())).toEqual([]);
        return;
      }
      await darkening;
      await expect
        .poll(() => backgroundOf(peek()))
        .toBe(resolveColour('var(--tint)'));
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

    it('BAN-1 A5 MO-4 pressing View more fades the Coming soon banner in over about 0.2 s, below the header and in the middle of the window; it fades out by itself after about 1.3 s', async () => {
      expect(banners()).toHaveLength(0);
      pressViewMore(DESIGN);
      const pressedAt = performance.now();
      await expect.poll(() => banners().length).toBe(1);
      await expectMotion(bannerBox, {name: 'toast-in', duration: 200});

      const {top, left, width} = boxOf(bannerBox());
      const headerBottom = boxOf(header()).bottom;
      expect(top).toBeGreaterThanOrEqual(headerBottom);
      expect(top - headerBottom).toBeLessThan(40);
      expect(Math.abs(left + width / 2 - window.innerWidth / 2)).toBeLessThan(
        1,
      );

      await expect
        .poll(() => motionsOn(bannerBox()), {interval: 16, timeout: 3000})
        .toContainEqual({name: 'toast-out', duration: 200});
      const shownFor = performance.now() - pressedAt;
      expect(shownFor).toBeGreaterThan(1200);
      expect(shownFor).toBeLessThan(1700);
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
    });

    it('BAN-2 pressing View more while the banner shows keeps the one banner, and starts its time again', async () => {
      pressViewMore(DESIGN);
      await expect.poll(() => banners().length).toBe(1);
      await wait(700);
      pressViewMore(ENGINEERING);
      const pressedAgainAt = performance.now();
      await nextFrames(4);
      expect(banners()).toHaveLength(1);

      // Past the 1.3 s of the first press, the banner still shows
      await wait(900);
      expect(banners()).toHaveLength(1);
      expect(opacityOf(bannerBox())).toBe('1');
      expect(motionsOn(bannerBox())).toEqual([]);

      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      const shownFor = performance.now() - pressedAgainAt;
      expect(shownFor).toBeGreaterThan(1200);
      expect(shownFor).toBeLessThan(2000);
    });
  });

  describe('with descriptions of every length', () => {
    /** One card whose first case has far more text than two lines hold, and whose second has a few words */
    const CARD_NAME = 'Lengths';
    const [{id, cases}] = SECTION_CARDS;
    const [firstCase, secondCase] = cases;
    const LONG_AND_SHORT = [
      {
        id,
        name: CARD_NAME,
        cases: [
          // Many times what two lines hold, whatever the font and the width
          {...firstCase, description: 'A long description. '.repeat(200)},
          {...secondCase, description: 'A short one'},
        ],
      },
    ];

    it('TXT-2 a description shows on at most two lines: a longer one is cut there with an ellipsis, and a short one shows whole', async () => {
      await render(
        <ProductSection
          section={WORKBENCH}
          tagline={PRODUCT_TAGLINE}
          cards={LONG_AND_SHORT}
        />,
      );
      const linesOf = (description: HTMLElement) =>
        heightOf(description) /
        parseFloat(getComputedStyle(description).lineHeight);
      const long = caseDescription(CARD_NAME);
      expect(linesOf(long)).toBeCloseTo(2, 1);
      // More text than shows: the rest is cut
      expect(long.scrollHeight).toBeGreaterThan(long.clientHeight);
      expect(getComputedStyle(long).webkitLineClamp).toBe('2');

      await userEvent.click(nextArrow(CARD_NAME));
      await expectPosition(CARD_NAME, '2 / 2');
      const short = caseDescription(CARD_NAME);
      expect(linesOf(short)).toBeCloseTo(1, 1);
      expect(short.scrollHeight).toBeLessThanOrEqual(short.clientHeight);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('MO-1 MO-2 MO-3 MO-4 a change of case, an arrow going and coming back, a peek darkening and the banner all happen at once', async () => {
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

      // MO-4
      motions = mostMotionsDuring(document, 1800);
      pressViewMore(DESIGN);
      await expect.poll(() => banners().length).toBe(1);
      expect(opacityOf(bannerBox())).toBe('1');
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      expect(await motions).toBe(0);
    });
  });
});
