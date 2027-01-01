// Spec: design/specs/common/display-box.md
// Spec: design/specs/home.md
// Spec: design/specs/common/reduced-motion.md
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {
  expectMotion,
  header,
  isPhone,
  motionsOn,
  nextFrames,
  renderHomePage,
  resolveColour,
} from '../../../../test/component/homePage';
import {
  HOME_BOXES,
  PRODUCT_BOXES,
  PROJECT_BOXES,
  WORK_BOXES,
  bannerBox,
  banners,
  boxDescription,
  boxParts,
  boxText,
  boxTitle,
  displayBox,
  pressViewMore,
  viewMore,
} from '../../../../test/component/displayBox';
import {
  mostMotionsDuring,
  wait,
} from '../../../../test/component/productSection';
import {SPOT_KEY} from '../spot-left/constants';
import {ComingSoonBanner} from './ComingSoonBanner';
import {NEXT_CASE_LABEL, PREVIOUS_CASE_LABEL} from './constants';
import {DisplayBox} from './DisplayBox';
import {HeaderBar} from '../page-frame/HeaderBar';

/** A product section card and a Work box: the box shows the same in both sections */
const [{label: DESIGN}] = PRODUCT_BOXES;
const [{label: APP}] = WORK_BOXES;
const ONE_OF_EACH = [DESIGN, APP];

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** A box whose thing has no page of its own: no box on the home page is one now */
const WITHOUT_PAGE = 'Without a page';
/** A case with a short description, and no page of its own */
const ONE_CASE = {
  key: 'case',
  drawing: <svg />,
  title: 'A title',
  description: 'A short one',
};

const boxOf = (element: Element) => element.getBoundingClientRect();
const backgroundOf = (element: Element) =>
  getComputedStyle(element).backgroundColor;
const opacityOf = (element: Element) => getComputedStyle(element).opacity;
const heightOf = (element: Element) => boxOf(element).height;

describe('display box', () => {
  describe('on the home page, with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('display-box:BOX-1 display-box:BOX-3 every box is its seal strip, its picture and its text, from top to bottom; the strip shows a red dot, then the box name, on no red background', () => {
      const red = resolveColour('var(--accent)');
      expect(HOME_BOXES).toHaveLength(11);
      for (const {label, name} of HOME_BOXES) {
        const parts = boxParts(label);
        expect(parts).toHaveLength(3);
        const [strip, picture, text] = parts;
        const [stripBox, pictureBox, textBox] = parts.map(boxOf);
        const wholeBox = boxOf(displayBox(label).element());
        expect(stripBox.top - wholeBox.top).toBeLessThan(2);
        expect(pictureBox.top).toBeGreaterThanOrEqual(stripBox.bottom - 0.5);
        expect(pictureBox.height).toBeGreaterThan(50);
        expect(picture.querySelector('svg')).not.toBeNull();
        expect(textBox.top).toBeGreaterThanOrEqual(pictureBox.bottom - 0.5);
        expect(wholeBox.bottom - textBox.bottom).toBeLessThan(2);
        expect(text.contains(boxTitle(label).element())).toBe(true);

        const nameLabel = displayBox(label)
          .getByText(name, {exact: true})
          .element();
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

    it('display-box:BOX-4 display-box:BOX-6 the text shows its title on the left, View more at the right end of the same line as small red text followed by an arrow, and its description below', () => {
      for (const label of ONE_OF_EACH) {
        const titleElement = boxTitle(label).element();
        const more = viewMore(label);
        const [textBox, titleBox, moreBox, descriptionBox] = [
          boxText(label),
          titleElement,
          more,
          boxDescription(label),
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
          resolveColour('var(--accent-text)'),
        );
        expect(parseFloat(getComputedStyle(more).fontSize)).toBeLessThan(
          parseFloat(getComputedStyle(titleElement).fontSize),
        );
      }
    });

    it('display-box:BOX-7 display-box:BOX-7-1 display-box:BOX-7-2 display-box:A3 pointing at View more underlines it at once, with no fade, on desktop, and changes nothing on a phone', async () => {
      for (const label of ONE_OF_EACH) {
        const more = viewMore(label);
        const decoration = () => getComputedStyle(more).textDecorationLine;
        expect(decoration()).toBe('none');
        await userEvent.hover(more);
        await nextFrames(2);
        expect(motionsOn(more)).toEqual([]);
        if (isPhone()) {
          await nextFrames(8);
          expect(decoration()).toBe('none');
        } else {
          expect(decoration()).toBe('underline');
        }
        await userEvent.unhover(more);
      }
    });

    it('display-box:BOX-13 a box with one case shows its whole drawing across the picture, with no peek, no arrow and no position on its seal strip', async () => {
      const oneCaseBoxes = [...PROJECT_BOXES, ...WORK_BOXES];
      expect(oneCaseBoxes).toHaveLength(7);
      for (const {label} of oneCaseBoxes) {
        const [strip, picture] = boxParts(label);
        const shown = Array.from(
          picture.querySelectorAll('[role="img"]'),
        ).filter(drawing => drawing.getClientRects().length > 0);
        expect(shown, label).toHaveLength(1);
        const [drawing] = shown;
        const drawingBox = boxOf(drawing);
        const pictureBox = boxOf(picture);
        expect(Math.abs(drawingBox.left - pictureBox.left)).toBeLessThan(1);
        expect(Math.abs(drawingBox.width - pictureBox.width)).toBeLessThan(1);
        expect(picture.scrollWidth).toBeLessThanOrEqual(picture.clientWidth);
        for (const arrow of [PREVIOUS_CASE_LABEL, NEXT_CASE_LABEL]) {
          expect(
            displayBox(label)
              .getByRole('button', {name: arrow, includeHidden: true})
              .elements(),
          ).toHaveLength(0);
        }
        expect(strip.textContent).not.toMatch(/\d+ \/ \d+/);
      }
    });

    it('display-box:BOX-20 display-box:R5 a box looks the same when pointed at or pressed, and its seal strip, picture, title and description lead nowhere', async () => {
      for (const label of ONE_OF_EACH) {
        const element = displayBox(label).element();
        const look = () => {
          const {
            backgroundColor,
            borderTopColor,
            boxShadow,
            transform,
            opacity,
          } = getComputedStyle(element);
          const {width, height} = boxOf(element);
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
        element.scrollIntoView({block: 'center', behavior: 'instant'});
        await nextFrames(2);
        const atRest = look();
        const addressAtRest = window.location.href;
        await userEvent.hover(boxDescription(label));
        await nextFrames(10);
        expect(look()).toEqual(atRest);
        expect(motionsOn(element)).toEqual([]);
        await commands.holdPointer(
          `[aria-label="${label}"] > :nth-child(3) p >> nth=0`,
        );
        await nextFrames(10);
        expect(look()).toEqual(atRest);
        await commands.releasePointer();

        const [strip, picture] = boxParts(label);
        for (const part of [
          strip,
          // The drawing that shows at this width
          Array.from(picture.querySelectorAll('svg')).find(
            svg => svg.getClientRects().length > 0,
          )!,
          boxTitle(label).element(),
          boxDescription(label),
        ]) {
          // A box can be nearly a window tall, so each part comes into view first, clear of the header
          part.scrollIntoView({block: 'center', behavior: 'instant'});
          await nextFrames(2);
          const scrollBeforeClick = window.scrollY;
          await userEvent.click(part, {position: {x: 4, y: 4}});
          await nextFrames(10);
          expect(Math.abs(window.scrollY - scrollBeforeClick)).toBeLessThan(2);
        }
        expect(banners()).toHaveLength(0);
        expect(window.location.href).toBe(addressAtRest);
      }
    });
  });

  describe('on its own', () => {
    /** A box whose thing has a page of its own: here, a place on this page */
    const PAGE_ADDRESS = '#a-page-of-its-own';
    const WITH_PAGE = 'With a page';
    const SHORT = 'Short';

    /** The boxes under a page's header, which the banner shows below */
    const renderBoxes = () =>
      render(
        <ComingSoonBanner>
          <HeaderBar>
            <span />
          </HeaderBar>
          <DisplayBox
            name={WITH_PAGE}
            cases={[
              {
                ...ONE_CASE,
                // Many times what two lines hold, whatever the font and the width
                description: 'A long description. '.repeat(200),
                href: PAGE_ADDRESS,
              },
            ]}
          />
          <DisplayBox name={WITHOUT_PAGE} cases={[ONE_CASE]} />
          <DisplayBox name={SHORT} cases={[ONE_CASE]} />
        </ComingSoonBanner>,
      );

    beforeEach(() => () => {
      history.replaceState(null, '', window.location.pathname);
    });

    it('display-box:BOX-9 display-box:A2 display-box:BOX-11 pressing View more fades the Coming soon banner in over about 0.2 s, below the header and in the middle of the window, and the page stays where it is; it fades out by itself after about 1.3 s', async () => {
      await renderBoxes();
      for (const label of [WITHOUT_PAGE, SHORT]) {
        viewMore(label).scrollIntoView({block: 'center', behavior: 'instant'});
        await nextFrames(2);
        const scrollAtRest = window.scrollY;
        const boxAtRest = boxOf(displayBox(label).element());
        expect(banners()).toHaveLength(0);
        pressViewMore(label);
        const pressedAt = performance.now();
        await expect.poll(() => banners().length).toBe(1);
        await expectMotion(bannerBox, {name: 'fade-in', duration: 200});

        const {top, left, width} = boxOf(bannerBox());
        const headerBottom = boxOf(header()).bottom;
        expect(top).toBeGreaterThanOrEqual(headerBottom);
        expect(top - headerBottom).toBeLessThan(40);
        expect(Math.abs(left + width / 2 - window.innerWidth / 2)).toBeLessThan(
          1,
        );
        // Nothing moves aside for it
        expect(window.scrollY).toBe(scrollAtRest);
        expect(boxOf(displayBox(label).element())).toEqual(boxAtRest);

        await expect
          .poll(() => motionsOn(bannerBox()), {interval: 16, timeout: 3000})
          .toContainEqual({name: 'fade-out', duration: 200});
        const shownFor = performance.now() - pressedAt;
        expect(shownFor).toBeGreaterThan(1200);
        expect(shownFor).toBeLessThan(1700);
        await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
        // Once it has gone, the page is as it was
        expect(window.scrollY).toBe(scrollAtRest);
        expect(boxOf(displayBox(label).element())).toEqual(boxAtRest);
      }
    });

    it('display-box:BOX-10 pressing View more while the banner shows, keeps the one banner and starts its time again', async () => {
      await renderBoxes();
      pressViewMore(WITHOUT_PAGE);
      await expect.poll(() => banners().length).toBe(1);
      await wait(400);
      pressViewMore(SHORT);
      await nextFrames(4);
      expect(banners()).toHaveLength(1);
      await wait(400);
      pressViewMore(WITHOUT_PAGE);
      const pressedAgainAt = performance.now();
      await nextFrames(4);
      expect(banners()).toHaveLength(1);

      // Past the 1.3 s of the first press, the banner still shows
      await wait(800);
      expect(banners()).toHaveLength(1);
      expect(opacityOf(bannerBox())).toBe('1');
      expect(motionsOn(bannerBox())).toEqual([]);

      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      const shownFor = performance.now() - pressedAgainAt;
      expect(shownFor).toBeGreaterThan(1200);
      expect(shownFor).toBeLessThan(2000);
    });

    it('display-box:BOX-5 a description shows on at most two lines: a longer one is cut there with an ellipsis, and a short one shows whole', async () => {
      await renderBoxes();
      const linesOf = (description: HTMLElement) =>
        heightOf(description) /
        parseFloat(getComputedStyle(description).lineHeight);
      const long = boxDescription(WITH_PAGE);
      expect(linesOf(long)).toBeCloseTo(2, 1);
      // More text than shows: the rest is cut
      expect(long.scrollHeight).toBeGreaterThan(long.clientHeight);
      expect(getComputedStyle(long).webkitLineClamp).toBe('2');

      const short = boxDescription(SHORT);
      expect(linesOf(short)).toBeCloseTo(1, 1);
      expect(short.scrollHeight).toBeLessThanOrEqual(short.clientHeight);
    });

    it('display-box:BOX-25 a name too long for one line of the seal strip wraps onto a second line, the two lines not touching, the red dot beside the first', async () => {
      const LONG_NAME = 'Systems - Partner Center Email Flow';
      await render(
        <ComingSoonBanner>
          <div className="w-[240px]">
            <DisplayBox name={LONG_NAME} cases={[ONE_CASE]} />
          </div>
        </ComingSoonBanner>,
      );
      const [strip] = boxParts(LONG_NAME);
      const [dot, nameLabel] = Array.from(strip.children);
      const range = document.createRange();
      range.selectNodeContents(nameLabel);
      // A line's words are as tall as their glyphs, without the room between lines
      const lines = Array.from(range.getClientRects()).filter(
        (rect, index, rects) =>
          rect.width > 0 &&
          rects.findIndex(other => other.top === rect.top) === index,
      );
      expect(lines).toHaveLength(2);
      const [first, second] = lines;
      expect(second.top - first.bottom).toBeGreaterThan(0.5);
      const dotBox = boxOf(dot);
      const dotMiddle = dotBox.top + dotBox.height / 2;
      expect(Math.abs(dotMiddle - (first.top + first.height / 2))).toBeLessThan(
        1.5,
      );
      expect(dotBox.right).toBeLessThanOrEqual(first.left);
    });

    it('display-box:BOX-8 display-box:BOX-8-1 display-box:BOX-8-2 display-box:A1 display-box:A2 View more opens the thing page when it has one, with no banner; when it has none yet, it shows the banner and the address stays the same', async () => {
      await renderBoxes();
      const addressAtRest = window.location.href;

      await userEvent.click(viewMore(WITHOUT_PAGE));
      await expect.poll(() => banners().length).toBe(1);
      expect(window.location.href).toBe(addressAtRest);
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);

      await userEvent.click(viewMore(WITH_PAGE));
      await expect.poll(() => window.location.hash).toBe(PAGE_ADDRESS);
      await nextFrames(10);
      expect(banners()).toHaveLength(0);
      expect(page.getByRole('link', {name: 'View more'}).elements()).toEqual([
        viewMore(WITH_PAGE),
      ]);
    });

    it('home:R4 clicking View more on a box with a page of its own keeps how far down the page was', async () => {
      await renderBoxes();
      // Room above the boxes, so View more sits well down the page
      document.body.style.paddingTop = `${window.innerHeight}px`;
      try {
        viewMore(WITH_PAGE).scrollIntoView({
          block: 'center',
          behavior: 'instant',
        });
        await nextFrames(2);
        const spot = window.scrollY;
        expect(spot).toBeGreaterThan(0);

        await userEvent.click(viewMore(WITH_PAGE));
        expect(sessionStorage.getItem(SPOT_KEY)).toBe(String(Math.round(spot)));
      } finally {
        document.body.style.paddingTop = '';
        sessionStorage.removeItem(SPOT_KEY);
      }
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('reduced-motion:RM-1-2 the banner shows and goes at once', async () => {
      // No box on the home page lacks a page now: a box of its own beside it
      await render(
        <ComingSoonBanner>
          <DisplayBox name={WITHOUT_PAGE} cases={[ONE_CASE]} />
        </ComingSoonBanner>,
      );
      const motions = mostMotionsDuring(document, 1800);
      pressViewMore(WITHOUT_PAGE);
      await expect.poll(() => banners().length).toBe(1);
      expect(opacityOf(bannerBox())).toBe('1');
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      expect(await motions).toBe(0);
    });
  });
});
