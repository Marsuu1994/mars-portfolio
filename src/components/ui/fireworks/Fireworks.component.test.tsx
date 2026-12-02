// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {commands} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {
  boxOf,
  brand,
  drawnPixels,
  fireworksPixels,
  fireworksRatio,
  header,
  headerLinks,
  isPhone,
  nextFrames,
  rail,
  railDot,
  renderHomePage,
  scrollSectionTo,
  scrollToInstantly,
  seal,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  aboutName,
  punchline,
  roleList,
} from '../../../../test/component/aboutSection';

const [ABOUT, , , , CONTACT] = SECTIONS;

/** About's name, punchline and role words */
const aboutParts = () => [aboutName(), punchline(), roleList()];

/** The rail's box, with a little room either side */
const railArea = () => {
  const {left, top, width, height} = boxOf(rail().element());
  return {left: left - 4, top, width: width + 8, height};
};

/** The sheet's column, top to bottom of the window */
const sheetColumn = () => {
  const {left, width} = boxOf(document.querySelector('main')!);
  return {left, top: 0, width, height: window.innerHeight};
};

describe('Fireworks', () => {
  describe('with motion allowed', () => {
    it('FW-1 the fireworks go off behind the content and never block a click', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const centres = [brand(), headerLinks().nth(1), seal(), railDot(CONTACT)]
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
      // Behind: were the canvas to take clicks, the content would still be on top of it
      const canvas = document.querySelector('canvas')!;
      canvas.style.pointerEvents = 'auto';
      const onTop = [...centres, {x: window.innerWidth / 2, y: 500}].map(
        ({x, y}) => document.elementFromPoint(x, y)?.tagName,
      );
      canvas.style.pointerEvents = '';
      expect(onTop).not.toContain('CANVAS');
    });

    it("FW-7 desktop: fireworks go off only in the margins beside the sheet; phone: anywhere but About's name, punchline and role words, a section title, the header or the rail", async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      let inMargins = 0;
      for (let frame = 0; frame < 40; frame++) {
        await nextFrames(3);
        expect(drawnPixels(boxOf(header()))).toBe(0);
        if (isPhone()) {
          expect(drawnPixels(railArea())).toBe(0);
          for (const part of aboutParts()) {
            expect(drawnPixels(boxOf(part))).toBe(0);
          }
        } else {
          const sheet = sheetColumn();
          expect(drawnPixels(sheet)).toBe(0);
          inMargins += drawnPixels({...sheet, left: 0, width: sheet.left});
        }
      }
      if (!isPhone()) expect(inMargins).toBeGreaterThan(0);
    });

    it('MO-9 fireworks keep going off: each rises, bursts and fades, and new ones follow', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = Array.from(fireworksPixels());
      await new Promise(resolve => setTimeout(resolve, 300));
      expect(Array.from(fireworksPixels())).not.toEqual(first);
      // Still going after every firework of the first volley is gone
      await new Promise(resolve => setTimeout(resolve, 2000));
      expect(drawnPixels()).toBeGreaterThan(0);
    });
  });

  describe('under reduced motion', () => {
    it('MO-9 FW-5 the fireworks stand still, drawn down the whole page, and scroll with it', async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = Array.from(fireworksPixels());
      await new Promise(resolve => setTimeout(resolve, 600));
      expect(Array.from(fireworksPixels())).toEqual(first);

      // Scrolled 100px, the drawing has moved up by exactly 100px
      const shift = Math.round(100 * fireworksRatio());
      const rowLength = document.querySelector('canvas')!.width * 4;
      await scrollToInstantly(100);
      const after = fireworksPixels();
      let drawn = 0;
      let same = 0;
      for (
        let row = 0;
        row * rowLength < after.length - shift * rowLength;
        row++
      ) {
        for (let column = 3; column < rowLength; column += 4) {
          const was = first[(row + shift) * rowLength + column];
          const now = after[row * rowLength + column];
          if (was === 0 && now === 0) continue;
          drawn++;
          if (Math.abs(was - now) <= 2) same++;
        }
      }
      expect(drawn).toBeGreaterThan(0);
      expect(same / drawn).toBeGreaterThan(0.98);

      // The page is covered from top to bottom
      for (const section of SECTIONS) {
        await scrollSectionTo(section, 0);
        expect(drawnPixels()).toBeGreaterThan(0);
      }
    });

    it("FW-7 MO-9 still fireworks keep to the margins on desktop, and on a phone off About's name, punchline and role words, the titles, the header and the rail", async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      expect(drawnPixels(boxOf(header()))).toBe(0);
      for (const section of SECTIONS) {
        await scrollSectionTo(section, 0.2);
        if (isPhone()) {
          const words =
            section === ABOUT
              ? aboutParts()
              : [sectionTitle(section).element()];
          for (const part of words) {
            expect(drawnPixels(boxOf(part))).toBe(0);
          }
          expect(drawnPixels(railArea())).toBe(0);
        } else {
          expect(drawnPixels(sheetColumn())).toBe(0);
        }
      }
    });
  });
});
