// Spec: design/specs/common/page-skeleton.md
// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {commands, page} from 'vitest/browser';
import {CONTACT_TAGLINE} from '@/content/contactSection';
import {SECTIONS} from '@/content/sections';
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
import {demoFigure} from '../../../../test/component/demoVideo';
import {HOME_BOXES, displayBox} from '../../../../test/component/displayBox';

const [, PRODUCT, , WORK, CONTACT] = SECTIONS;

/**
 * How long a test that watches the fireworks across the whole home page on
 * a phone may take: it waits for frame after frame, and each frame draws
 * the whole page, drawings and their halos included, which is slow on CI's
 * software rendering. That is past Vitest's 15 s default: on CI the
 * keep-off test took 12.8 s before the drawn halos, and timed out after.
 */
const WHOLE_PAGE_TIMEOUT_MS = 25_000;

/** About's name, punchline and role words */
const aboutParts = () => [aboutName(), punchline(), roleList()];

/** What fireworks keep off on a phone, but the header: the demo, every display box, and Contact's addresses */
const keptOffParts = () => [
  demoFigure(),
  ...HOME_BOXES.map(({label}) => displayBox(label).element()),
  ...Array.from(sectionOf(CONTACT).querySelectorAll('a')),
];

/** How much the fireworks have drawn on `parts`, in the window */
const drawnOn = async (parts: Element[]) => {
  let total = 0;
  for (const part of parts) total += await drawnPixels(boxOf(part));
  return total;
};

/** Contact's title and tagline */
const contactHeading = () => [
  sectionTitle(CONTACT).element(),
  page.getByText(CONTACT_TAGLINE).element(),
];

/** Wait, up to `timeout` milliseconds, until fireworks have gone off on each of `parts` at least once */
const expectEachDrawnOn = (parts: () => Element[], timeout: number) => {
  const drawnOnOnce = new Set<Element>();
  return expect
    .poll(
      async () => {
        for (const part of parts()) {
          if ((await drawnOn([part])) > 0) drawnOnOnce.add(part);
        }
        return drawnOnOnce.size;
      },
      {timeout},
    )
    .toBe(parts().length);
};

/**
 * The share of the pixels drawn in `before` or `after` that are drawn alike
 * `rows` rows higher in `after`: 1 when the drawing moved up by exactly that.
 */
const shareMovedUp = (
  {data: before, width}: ImageData,
  {data: after}: ImageData,
  rows: number,
) => {
  const rowLength = width * 4;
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

/** How far the content shifts down in the test that moves it */
const CONTENT_SHIFT = 300;

/** By the demo and Product's boxes, by Work's boxes, and by Contact's addresses, fireworks never draw on what they keep off, for a while */
const expectNeverDrawnOnKeptOffParts = async () => {
  for (const section of [PRODUCT, WORK, CONTACT]) {
    await scrollSectionTo(section, 0);
    for (let frame = 0; frame < 40; frame++) {
      await nextFrames(3);
      expect(await drawnOn(keptOffParts())).toBe(0);
    }
  }
};

const wait = (milliseconds: number) =>
  new Promise(resolve => setTimeout(resolve, milliseconds));

/** The sheet's column, top to bottom of the window */
const sheetColumn = () => {
  const {left, width} = boxOf(document.querySelector('main')!);
  return {left, top: 0, width, height: window.innerHeight};
};

describe('Fireworks', () => {
  describe('with motion allowed', () => {
    it('page-skeleton:FW-1 the fireworks go off behind the content and never block a click', async () => {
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

    it(
      "page-skeleton:FW-7 page-skeleton:FW-7-1 page-skeleton:FW-7-2 home:FW-1 home:FW-1-1 home:FW-1-2 desktop: fireworks go off only in the margins beside the sheet; phone: never on the demo, a display box, Contact's addresses or the header",
      async () => {
        await renderHomePage();
        await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
        let inMargins = 0;
        for (let frame = 0; frame < 40; frame++) {
          await nextFrames(3);
          expect(await drawnPixels(boxOf(header()))).toBe(0);
          if (!isPhone()) {
            const sheet = sheetColumn();
            expect(await drawnPixels(sheet)).toBe(0);
            inMargins += await drawnPixels({
              ...sheet,
              left: 0,
              width: sheet.left,
            });
          }
        }
        if (!isPhone()) {
          expect(inMargins).toBeGreaterThan(0);
          return;
        }
        await expectNeverDrawnOnKeptOffParts();
      },
      WHOLE_PAGE_TIMEOUT_MS,
    );

    it(
      "page-skeleton:FW-7-2 home:FW-1-1 home:FW-1-2 on a phone, fireworks still keep off the demo, a display box and Contact's addresses after the page's content shifts",
      async () => {
        if (!isPhone()) return;
        await renderHomePage();
        await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
        // Everything on the sheet moves down, after fireworks have gone off around where it was
        document.querySelector('main')!.style.paddingTop = `${CONTENT_SHIFT}px`;
        await expectNeverDrawnOnKeptOffParts();
      },
      WHOLE_PAGE_TIMEOUT_MS,
    );

    it(
      "home:FW-1 on a phone, fireworks go off on About's name, punchline and role words, and on a section's title and tagline",
      async () => {
        if (!isPhone()) return;
        await renderHomePage();
        await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
        await expectEachDrawnOn(aboutParts, 12000);
        await scrollToInstantly(maxScroll());
        await expectEachDrawnOn(contactHeading, 8000);
      },
      WHOLE_PAGE_TIMEOUT_MS,
    );

    it('page-skeleton:MO-9 fireworks keep going off, and new ones follow', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = Array.from(await fireworksPixels());
      await wait(300);
      expect(Array.from(await fireworksPixels())).not.toEqual(first);
      // Still going after every firework of the first volley is gone
      await wait(2000);
      expect(await drawnPixels()).toBeGreaterThan(0);
    });

    it('page-skeleton:MO-10 page-skeleton:FW-5 while the window is unfocused the fireworks stand still and scroll with the page; focused again, they carry on from where they stopped', async () => {
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      // Some fireworks have burst
      await wait(700);
      window.dispatchEvent(new Event('blur'));
      await nextFrames(2);
      const stood = await fireworksImage();
      await wait(600);
      expect(pixelsChanged(stood.data, await fireworksPixels())).toBe(0);

      // Scrolled 100px, the standing fireworks have moved up by exactly 100px
      await scrollToInstantly(100);
      const scrolled = await fireworksImage();
      expect(
        shareMovedUp(
          stood,
          scrolled,
          Math.round(100 * (await fireworksRatio())),
        ),
      ).toBeGreaterThan(0.98);

      // Standing longer than a firework lasts, then focused: the same fireworks carry on
      await wait(800);
      window.dispatchEvent(new Event('focus'));
      await expect
        .poll(async () => pixelsChanged(scrolled.data, await fireworksPixels()))
        .toBeGreaterThan(0);
      expect(
        shareStillDrawn(scrolled.data, await fireworksPixels()),
      ).toBeGreaterThan(0.5);
    });
  });

  describe('under reduced motion', () => {
    it('page-skeleton:MO-9-1 page-skeleton:FW-5 the fireworks stand still, drawn down the whole page, and scroll with it', async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const first = await fireworksImage();
      await wait(600);
      expect(Array.from(await fireworksPixels())).toEqual(
        Array.from(first.data),
      );

      // Scrolled 100px, the drawing has moved up by exactly 100px
      await scrollToInstantly(100);
      expect(
        shareMovedUp(
          first,
          await fireworksImage(),
          Math.round(100 * (await fireworksRatio())),
        ),
      ).toBeGreaterThan(0.98);

      // The page is covered from top to bottom
      for (const section of SECTIONS) {
        await scrollSectionTo(section, 0);
        expect(await drawnPixels()).toBeGreaterThan(0);
      }
    });

    it("page-skeleton:FW-7-1 page-skeleton:FW-7-2 page-skeleton:MO-9-1 home:FW-1-1 home:FW-1-2 still fireworks keep to the margins on desktop, and on a phone off the demo, the display boxes, Contact's addresses and the header", async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      expect(await drawnPixels(boxOf(header()))).toBe(0);
      for (const section of SECTIONS) {
        await scrollSectionTo(section, 0.2);
        if (isPhone()) {
          expect(await drawnOn(keptOffParts())).toBe(0);
        } else {
          expect(await drawnPixels(sheetColumn())).toBe(0);
        }
      }
    });
  });
});
