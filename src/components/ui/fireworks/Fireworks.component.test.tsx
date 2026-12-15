// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {commands} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {
  brand,
  drawnPixels,
  fireworksCanvases,
  fireworksImage,
  fireworksPixels,
  fireworksRatio,
  headerLinks,
  isPhone,
  nextFrames,
  railDot,
  renderHomePage,
  scrollToInstantly,
  seal,
} from '../../../../test/component/homePage';
import {
  aboutName,
  punchline,
  roleList,
} from '../../../../test/component/aboutSection';

const [, , , , CONTACT] = SECTIONS;

/** About's name, punchline and role words */
const aboutParts = () => [aboutName(), punchline(), roleList()];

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

describe('Fireworks', () => {
  describe('with motion allowed', () => {
    it('home:FW-1 the fireworks go off behind the content and never block a click', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      // A phone has no rail
      const railDots = isPhone() ? [] : [railDot(CONTACT)];
      const centres = [brand(), headerLinks().nth(1), seal(), ...railDots]
        .map(target => target.element())
        .concat(aboutParts())
        .map(target => {
          const {left, top, width, height} = target.getBoundingClientRect();
          return {x: left + width / 2, y: top + height / 2};
        });
      // A click on each lands on the page, never on the fireworks
      for (const {x, y} of centres) {
        expect(document.elementFromPoint(x, y)?.tagName).not.toBe('CANVAS');
      }
      // Behind: were the canvases to take clicks, the content would still be on top of them
      const canvases = fireworksCanvases();
      for (const canvas of canvases) canvas.style.pointerEvents = 'auto';
      const onTop = [...centres, {x: window.innerWidth / 2, y: 500}].map(
        ({x, y}) => document.elementFromPoint(x, y)?.tagName,
      );
      for (const canvas of canvases) canvas.style.pointerEvents = '';
      expect(onTop).not.toContain('CANVAS');
    });

    it('home:MO-9 fireworks keep going off: what they draw keeps changing, and new ones follow once the first have gone', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = Array.from(fireworksPixels());
      await wait(300);
      expect(Array.from(fireworksPixels())).not.toEqual(first);
      // Still going after every firework of the first volley is gone
      await wait(2000);
      expect(drawnPixels()).toBeGreaterThan(0);
    });

    it('home:MO-10 home:FW-5 while the window is unfocused the fireworks stand still and scroll with the page; focused again, they carry on from where they stopped', async () => {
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
    it('home:MO-9-1 home:FW-5 the fireworks stand still, and scroll with the page', async () => {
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
    });
  });
});
