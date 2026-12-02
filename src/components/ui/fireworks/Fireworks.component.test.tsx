// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {commands} from 'vitest/browser';
import {SECTIONS, type Section} from '@/content/sections';
import {CanvasLayer} from './constants';
import {
  boxOf,
  brand,
  drawnPixels,
  fireworksCanvases,
  fireworksImage,
  fireworksPixels,
  fireworksRatio,
  header,
  headerLinks,
  isPhone,
  maxScroll,
  nextFrames,
  railDot,
  renderHomePage,
  scrollSectionTo,
  scrollToInstantly,
  seal,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  aboutName,
  punchline,
  roleList,
} from '../../../../test/component/aboutSection';

const [ABOUT, , , , CONTACT] = SECTIONS;
/** The sections open to fireworks: on desktop they go off on the sheet there, over the words */
const OPEN_SECTIONS: readonly Section[] = [ABOUT, CONTACT];
/** The sections with a title fireworks keep off on a phone */
const CLOSED_SECTIONS = SECTIONS.filter(
  section => !OPEN_SECTIONS.includes(section),
);

/** About's name, punchline and role words */
const aboutParts = () => [aboutName(), punchline(), roleList()];
/**
 * The words fireworks go off on, on a phone, only because their section is
 * open: About's name, punchline and role words, or Contact's title, which
 * fireworks keep off in every other section.
 */
const openWords = (section: Section) =>
  section === ABOUT ? aboutParts() : [sectionTitle(section).element()];

/**
 * The share of the pixels drawn in `before` or `after` that are drawn alike
 * `rows` rows higher in `after`: 1 when the drawing moved up by exactly that.
 */
const shareMovedUp = (
  before: Uint8ClampedArray,
  after: Uint8ClampedArray,
  rows: number,
) => {
  const rowLength = fireworksImage().width * 4;
  let drawn = 0;
  let same = 0;
  for (let row = 0; row * rowLength < after.length - rows * rowLength; row++) {
    for (let column = 3; column < rowLength; column += 4) {
      const was = before[(row + rows) * rowLength + column];
      const now = after[row * rowLength + column];
      if (was === 0 && now === 0) continue;
      drawn++;
      if (Math.abs(was - now) <= 2) same++;
    }
  }
  return drawn === 0 ? 0 : same / drawn;
};

/** How many pixels differ between `before` and `after`: a loop, quick on a whole window's pixels */
const pixelsChanged = (before: Uint8ClampedArray, after: Uint8ClampedArray) => {
  let changed = 0;
  for (let i = 3; i < before.length; i += 4) {
    if (before[i] !== after[i]) changed++;
  }
  return changed;
};

/** The share of the pixels drawn in `before` that are still drawn in `after` */
const shareStillDrawn = (
  before: Uint8ClampedArray,
  after: Uint8ClampedArray,
) => {
  let drawn = 0;
  let still = 0;
  for (let i = 3; i < before.length; i += 4) {
    if (before[i] === 0) continue;
    drawn++;
    if (after[i] > 0) still++;
  }
  return drawn === 0 ? 0 : still / drawn;
};

const wait = (milliseconds: number) =>
  new Promise(resolve => setTimeout(resolve, milliseconds));

/** The sheet's column, top to bottom of the window */
const sheetColumn = () => {
  const {left, width} = boxOf(document.querySelector('main')!);
  return {left, top: 0, width, height: window.innerHeight};
};

/** The sheet's column from `top` to `bottom` in the window */
const sheetBand = (top: number, bottom: number) => ({
  ...sheetColumn(),
  top,
  height: bottom - top,
});

/**
 * How much the fireworks have drawn on the sheet outside `open`, in the
 * window, a pixel's give at its edges for a line's width.
 */
const drawnOnSheetOutside = (open: Section) => {
  const {top, bottom} = sectionOf(open).getBoundingClientRect();
  return (
    drawnPixels(sheetBand(0, top - 1)) +
    drawnPixels(sheetBand(bottom + 1, window.innerHeight))
  );
};

/** How much the fireworks have drawn on `section`'s part of the sheet, on the canvas over it */
const drawnOverSheetIn = (section: Section) => {
  const {top, bottom} = sectionOf(section).getBoundingClientRect();
  return drawnPixels(sheetBand(top, bottom), CanvasLayer.Over);
};

/** How much the fireworks have drawn on an open section's words */
const drawnOnWords = (section: Section) =>
  openWords(section).reduce(
    (total, word) => total + drawnPixels(boxOf(word)),
    0,
  );

/** With `canvases` taking clicks, what is on top at each point */
const onTopWithCanvases = (
  canvases: HTMLCanvasElement[],
  points: {x: number; y: number}[],
) => {
  for (const canvas of canvases) canvas.style.pointerEvents = 'auto';
  const onTop = points.map(
    ({x, y}) => document.elementFromPoint(x, y)?.tagName,
  );
  for (const canvas of canvases) canvas.style.pointerEvents = '';
  return onTop;
};

describe('Fireworks', () => {
  describe('with motion allowed', () => {
    it('FW-1 the fireworks go off behind the content, except on desktop in About and Contact, where they go off on top of the words, and never block a click', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const centreOf = (target: Element) => {
        const {left, top, width, height} = target.getBoundingClientRect();
        return {x: left + width / 2, y: top + height / 2};
      };
      // A phone has no rail
      const railDots = isPhone() ? [] : [railDot(CONTACT)];
      const chrome = [brand(), headerLinks().nth(1), seal(), ...railDots].map(
        target => centreOf(target.element()),
      );
      const words = aboutParts().map(centreOf);
      // A click on each lands on the page, never on the fireworks
      for (const {x, y} of [...chrome, ...words]) {
        expect(document.elementFromPoint(x, y)?.tagName).not.toBe('CANVAS');
      }
      // Behind: were the canvases behind to take clicks, the content would still be on top of them
      expect(
        onTopWithCanvases(fireworksCanvases(CanvasLayer.Behind), [
          ...chrome,
          ...words,
          {x: window.innerWidth / 2, y: 500},
        ]),
      ).not.toContain('CANVAS');
      // On top: the canvas over the sheet is above About's words on desktop, and below the header and the rail
      const over = fireworksCanvases(CanvasLayer.Over);
      if (isPhone()) {
        expect(over.every(({width}) => width === 0)).toBe(true);
        return;
      }
      expect(onTopWithCanvases(over, words)).toEqual(words.map(() => 'CANVAS'));
      expect(onTopWithCanvases(over, chrome)).not.toContain('CANVAS');
    });

    it("FW-7 desktop: fireworks go off in the margins beside the sheet, and on the sheet only in About and Contact; phone: anywhere, About's and Contact's words included, but never on another section's title or on the header", async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      // At the top of the page About is in the window, and at the bottom Contact
      for (const [open, scrollY] of [
        [ABOUT, 0],
        [CONTACT, maxScroll()],
      ] as const) {
        await scrollToInstantly(scrollY);
        let inMargins = 0;
        for (let frame = 0; frame < 40; frame++) {
          await nextFrames(3);
          expect(drawnPixels(boxOf(header()))).toBe(0);
          if (isPhone()) {
            for (const section of CLOSED_SECTIONS) {
              expect(drawnPixels(boxOf(sectionTitle(section).element()))).toBe(
                0,
              );
            }
          } else {
            expect(drawnOnSheetOutside(open)).toBe(0);
            const {left} = sheetColumn();
            inMargins += drawnPixels({...sheetColumn(), left: 0, width: left});
          }
        }
        // Words and all: sooner or later, one goes off on them
        if (isPhone()) {
          await expect
            .poll(() => drawnOnWords(open), {timeout: 8000})
            .toBeGreaterThan(0);
        } else {
          expect(inMargins).toBeGreaterThan(0);
          await expect
            .poll(() => drawnOverSheetIn(open), {timeout: 8000})
            .toBeGreaterThan(0);
        }
      }
    });

    it('MO-9 fireworks keep going off: each rises, bursts and fades, and new ones follow', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = Array.from(fireworksPixels());
      await wait(300);
      expect(Array.from(fireworksPixels())).not.toEqual(first);
      // Still going after every firework of the first volley is gone
      await wait(2000);
      expect(drawnPixels()).toBeGreaterThan(0);
    });

    it('MO-10 FW-5 while the window is unfocused the fireworks stand still and scroll with the page; focused again, they carry on from where they stopped', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      // Some fireworks have burst
      await wait(700);
      window.dispatchEvent(new Event('blur'));
      await nextFrames(2);
      const stood = fireworksPixels();
      await wait(600);
      expect(pixelsChanged(stood, fireworksPixels())).toBe(0);

      // Scrolled 100px, the standing fireworks have moved up by exactly 100px
      await scrollToInstantly(100);
      const scrolled = fireworksPixels();
      expect(
        shareMovedUp(stood, scrolled, Math.round(100 * fireworksRatio())),
      ).toBeGreaterThan(0.98);

      // Standing longer than a firework lasts, then focused: the same fireworks carry on
      await wait(800);
      window.dispatchEvent(new Event('focus'));
      await expect
        .poll(() => pixelsChanged(scrolled, fireworksPixels()))
        .toBeGreaterThan(0);
      expect(shareStillDrawn(scrolled, fireworksPixels())).toBeGreaterThan(0.5);
    });
  });

  describe('under reduced motion', () => {
    it('MO-9 FW-5 the fireworks stand still, drawn down the whole page, and scroll with it', async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = fireworksPixels();
      await wait(600);
      expect(Array.from(fireworksPixels())).toEqual(Array.from(first));

      // Scrolled 100px, the drawing has moved up by exactly 100px
      await scrollToInstantly(100);
      expect(
        shareMovedUp(
          first,
          fireworksPixels(),
          Math.round(100 * fireworksRatio()),
        ),
      ).toBeGreaterThan(0.98);

      // The page is covered from top to bottom
      for (const section of SECTIONS) {
        await scrollSectionTo(section, 0);
        expect(drawnPixels()).toBeGreaterThan(0);
      }
    });

    it("FW-7 MO-9 still fireworks keep to the margins on desktop and to About and Contact on the sheet, and on a phone off the other sections' titles and the header", async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      expect(drawnPixels(boxOf(header()))).toBe(0);
      if (!isPhone()) expect(drawnOverSheetIn(ABOUT)).toBeGreaterThan(0);
      for (const section of CLOSED_SECTIONS) {
        await scrollSectionTo(section, 0.2);
        if (isPhone()) {
          expect(drawnPixels(boxOf(sectionTitle(section).element()))).toBe(0);
        } else {
          const {top, bottom} = sectionOf(section).getBoundingClientRect();
          expect(drawnPixels(sheetBand(top + 1, bottom - 1))).toBe(0);
        }
      }
    });
  });
});
