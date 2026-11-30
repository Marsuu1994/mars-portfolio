// Spec: design/specs/home.md
import {type Page, expect} from '@playwright/test';
import {
  BRAND_NAME,
  CURRENT_SECTION_LINE,
} from '../src/components/site/page-shell/constants';
import {railName} from '../src/components/site/page-shell/sectionNames';
import {SEAL_HINT} from '../src/components/ui/theme-toggle/constants';
import {Theme} from '../src/components/ui/theme/currentTheme';
import {SECTIONS} from '../src/content/sections';
import {
  V1_PATH,
  brand,
  clickAndTrackScroll,
  drawnPixels,
  expectCurrent,
  expectMotion,
  fireworksLightness,
  headerLinks,
  isPhone,
  motionsOn,
  motionsOnPage,
  nextFrames,
  pageIsInk,
  rail,
  railDot,
  readChrome,
  scrollState,
  scrollToInstantly,
  seal,
  sealGlyph,
  sectionOf,
  sectionTitle,
  sectionTop,
  systemTheme,
  test,
  tooltip,
} from '../test/v1Page';

const [ABOUT, WORKBENCH, PROJECTS, WORK, CONTACT] = SECTIONS;
const LAST_INDEX = SECTIONS.length - 1;

/** The seal's face: the red square that tilts and stamps */
const sealFace = (page: Page) => seal(page).locator('> span');

const otherTheme = (theme: Theme) =>
  theme === Theme.Ink ? Theme.Paper : Theme.Ink;

const openPage = async (page: Page, hash = '') => {
  await page.goto(`${V1_PATH}${hash}`);
  await page.waitForLoadState('networkidle');
};

/** Wait until the page shows `theme`, with the seal saying so. */
const expectTheme = async (page: Page, theme: Theme) => {
  await expect.poll(() => pageIsInk(page)).toBe(theme === Theme.Ink);
  await expect(sealGlyph(page, theme)).toBeVisible();
  await expect(sealGlyph(page, otherTheme(theme))).toBeHidden();
};

/** Scroll a section's start to `share` of the window's height from its top. */
const scrollSectionTo = async (
  page: Page,
  sectionIndex: number,
  share: number,
) => {
  const top = await sectionOf(page, SECTIONS[sectionIndex]).evaluate(
    element => (element as HTMLElement).offsetTop,
  );
  const {viewportHeight} = await scrollState(page);
  await scrollToInstantly(page, top - viewportHeight * share);
};

const expectSectionAtTop = async (page: Page, sectionIndex: number) =>
  expect
    .poll(async () => Math.abs(await sectionTop(page, SECTIONS[sectionIndex])))
    .toBeLessThan(2);

test.describe('home page', () => {
  test.describe('with motion allowed', () => {
    test.beforeEach(async ({page}) => openPage(page));

    test('ST-1 TH-1 the page opens in the system theme, and the seal shows it, from the first paint', async ({
      page,
      browser,
    }) => {
      for (const theme of [Theme.Paper, Theme.Ink]) {
        await page.emulateMedia({
          colorScheme: theme === Theme.Ink ? 'dark' : 'light',
        });
        await page.reload();
        await expectTheme(page, theme);

        // Before any script runs: the page as the server sends it
        const noScript = await browser.newContext({
          javaScriptEnabled: false,
          colorScheme: theme === Theme.Ink ? 'dark' : 'light',
          viewport: page.viewportSize(),
        });
        const firstPaint = await noScript.newPage();
        await firstPaint.goto(new URL(V1_PATH, page.url()).toString());
        await expectTheme(firstPaint, theme);
        await noScript.close();
      }
    });

    test('ST-2 until the seal is pressed, the page follows a change of the system setting', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      await expectTheme(page, start);
      await page.emulateMedia({
        colorScheme: start === Theme.Ink ? 'light' : 'dark',
      });
      await expectTheme(page, otherTheme(start));
      await page.emulateMedia({
        colorScheme: start === Theme.Ink ? 'dark' : 'light',
      });
      await expectTheme(page, start);
    });

    test('ST-3 once the seal is pressed, the page keeps the picked theme when the system setting changes', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      await seal(page).click();
      await expectTheme(page, otherTheme(start));
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({colorScheme: scheme});
        await nextFrames(page);
        await expectTheme(page, otherTheme(start));
      }
    });

    test('ST-4 a picked theme lasts for this visit only: reloading opens the page in the system theme', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      await seal(page).click();
      await expectTheme(page, otherTheme(start));
      await page.reload();
      await expectTheme(page, start);
    });

    test('HD-1 the header stays at the top while you scroll', async ({
      page,
    }) => {
      const header = page.getByRole('banner');
      await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
      await scrollSectionTo(page, 2, 0.3);
      await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
      await expect(header).toBeInViewport();
    });

    test('HD-2 the header shows the brand, the five links and the seal, left to right; a phone shows only the brand red dot', async ({
      page,
    }) => {
      await expect(headerLinks(page)).toHaveText(
        SECTIONS.map(({navLabel}) => navLabel),
      );
      const brandBox = (await brand(page).boundingBox())!;
      const firstLink = (await headerLinks(page).first().boundingBox())!;
      const lastLink = (await headerLinks(page).last().boundingBox())!;
      const sealBox = (await seal(page).boundingBox())!;
      expect(brandBox.x + brandBox.width).toBeLessThanOrEqual(firstLink.x);
      expect(lastLink.x + lastLink.width).toBeLessThanOrEqual(sealBox.x);
      await expect(seal(page)).toBeVisible();
      const redDot = brand(page).locator('span').first();
      await expect(redDot).toBeVisible();
      if (isPhone(page)) {
        await expect(brand(page).getByText(BRAND_NAME)).toBeHidden();
      } else {
        await expect(brand(page).getByText(BRAND_NAME)).toBeVisible();
      }
    });

    test('HD-3 only the current section link has darker text and a red underline', async ({
      page,
    }) => {
      const check = (index: number) =>
        expect
          .poll(async () =>
            (await readChrome(page)).links.map(({dark, underlined}) => ({
              dark,
              underlined,
            })),
          )
          .toEqual(
            SECTIONS.map((_, linkIndex) => ({
              dark: linkIndex === index,
              underlined: linkIndex === index,
            })),
          );
      await check(0);
      await scrollSectionTo(page, 3, 0);
      await check(3);
    });

    test('HD-4 MO-7 pointing at a link darkens its text over about 0.2 s on desktop, and changes nothing on a phone', async ({
      page,
    }) => {
      const link = headerLinks(page).nth(2);
      await link.hover();
      if (isPhone(page)) {
        await nextFrames(page, 10);
        expect((await readChrome(page)).links[2].dark).toBe(false);
        expect(await motionsOn(link)).toEqual([]);
        return;
      }
      await expectMotion(link, {name: 'color', duration: 200});
      await expect
        .poll(async () => (await readChrome(page)).links[2].dark)
        .toBe(true);
    });

    test('RL-1 the rail stays on the right, in the middle of the window, with a dot for each section from top to bottom', async ({
      page,
    }) => {
      const check = async () => {
        const {rail: railBox, dots} = await readChrome(page);
        const {viewportHeight} = await scrollState(page);
        const width = page.viewportSize()!.width;
        expect(Math.abs(railBox.centerY - viewportHeight / 2)).toBeLessThan(2);
        expect(railBox.right).toBeGreaterThan(width - 40);
        expect(railBox.right).toBeLessThanOrEqual(width);
        expect(dots).toHaveLength(SECTIONS.length);
      };
      await check();
      let previousY = -Infinity;
      for (const section of SECTIONS) {
        const box = (await railDot(page, section).boundingBox())!;
        expect(box.y).toBeGreaterThan(previousY);
        previousY = box.y;
      }
      await scrollSectionTo(page, 2, 0.5);
      await check();
    });

    test('RL-2 A7 the fill is empty at the top of the page, grows as you scroll, and is full at the bottom, with the current section following', async ({
      page,
    }) => {
      await expect.poll(async () => (await readChrome(page)).fill).toBe(0);
      const {maxScroll} = await scrollState(page);
      await expectCurrent(page, 0);
      await scrollToInstantly(page, maxScroll / 2);
      await expect
        .poll(async () => (await readChrome(page)).fill)
        .toBeCloseTo(0.5, 1);
      // Halfway down five equal sections, Projects has reached the upper half (R1)
      await expectCurrent(page, 2);
      await scrollToInstantly(page, maxScroll);
      await expect
        .poll(async () => (await readChrome(page)).fill)
        .toBeCloseTo(1, 2);
      await expectCurrent(page, LAST_INDEX);
    });

    test('RL-3 each dot marks where its section starts: with that start at the top of the window, the fill reaches the dot', async ({
      page,
    }) => {
      for (const [index, section] of SECTIONS.entries()) {
        await scrollSectionTo(page, index, 0);
        await expect
          .poll(async () => Math.abs(await sectionTop(page, section)))
          .toBeLessThan(2);
        await expect
          .poll(async () => {
            const {fill, dots} = await readChrome(page);
            return Math.abs(fill - dots[index].position);
          })
          .toBeLessThan(0.01);
      }
    });

    test('RL-4 MO-8 dots before the current section are filled, the current one filled and bigger, the rest hollow, changing over about 0.25 s', async ({
      page,
    }) => {
      await scrollSectionTo(page, 2, 0);
      await expectCurrent(page, 2);
      await expect
        .poll(async () =>
          (await readChrome(page)).dots.map(
            ({filled, size}) =>
              `${filled ? 'filled' : 'hollow'} ${Math.round(size)}`,
          ),
        )
        .toEqual(['filled 7', 'filled 7', 'filled 11', 'hollow 7', 'hollow 7']);

      // Moving on one section restyles the dot that becomes current, over 0.25 s
      await scrollSectionTo(page, 3, 0);
      const circle = railDot(page, WORK).locator('span');
      await expectMotion(circle, {name: 'width', duration: 250});
      await expectMotion(circle, {name: 'background-color', duration: 250});
    });

    test('RL-5 MO-6 A5 pointing at a dot shows its number and title, fading in over about 0.2 s, on desktop; a phone shows no name', async ({
      page,
    }) => {
      for (const [index, section] of SECTIONS.entries()) {
        await railDot(page, section).hover();
        const name = tooltip(page, railName(index, section));
        if (isPhone(page)) {
          await nextFrames(page, 10);
          await expect(name).toBeHidden();
          continue;
        }
        if (index === 0) {
          await expectMotion(name, {name: 'tooltip-in', duration: 200});
        }
        await expect(name).toBeVisible();
      }
    });

    test('RL-6 when a section changes size, the dots move to match where the sections start', async ({
      page,
    }) => {
      const before = (await readChrome(page)).dots.map(dot => dot.position);
      await sectionOf(page, PROJECTS).evaluate(element => {
        (element as HTMLElement).style.minHeight = '250vh';
      });
      await expect
        .poll(async () => (await readChrome(page)).dots[3].position)
        .toBeGreaterThan(before[3] + 0.05);
      for (const index of [1, 2, 3]) {
        await scrollSectionTo(page, index, 0);
        await expect
          .poll(async () => {
            const {fill, dots} = await readChrome(page);
            return Math.abs(fill - dots[index].position);
          })
          .toBeLessThan(0.01);
      }
    });

    test('SEC-1 five sections, in order, each showing only its title', async ({
      page,
    }) => {
      await expect(page.getByRole('heading', {level: 2})).toHaveText(
        SECTIONS.map(({title}) => title),
      );
      for (const section of SECTIONS) {
        await expect(sectionOf(page, section)).toHaveText(section.title);
      }
    });

    test('SEC-2 each section is as tall as its content; with no content yet, one window tall', async ({
      page,
    }) => {
      const {viewportHeight} = await scrollState(page);
      for (const section of SECTIONS) {
        const box = (await sectionOf(page, section).boundingBox())!;
        expect(Math.abs(box.height - viewportHeight)).toBeLessThanOrEqual(1);
      }
      // Content taller than the window makes its section taller
      await sectionTitle(page, PROJECTS).evaluate(title => {
        const content = document.createElement('div');
        content.style.height = '1600px';
        title.after(content);
      });
      await expect
        .poll(
          async () => (await sectionOf(page, PROJECTS).boundingBox())!.height,
        )
        .toBeGreaterThan(1600);
    });

    test('SEC-3 desktop: the sections sit on the lighter sheet, with darker paper either side; phone: across the full width, on one paper', async ({
      page,
    }) => {
      const width = page.viewportSize()!.width;
      const look = await page.evaluate(() => {
        const lightness = (colour: string) => {
          const [red, green, blue] = (colour.match(/[\d.]+/g) ?? []).map(
            Number,
          );
          return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
        };
        const main = document.querySelector('main')!;
        return {
          sheet: getComputedStyle(main).backgroundColor,
          sheetLightness: lightness(getComputedStyle(main).backgroundColor),
          deskLightness: lightness(
            getComputedStyle(document.body).backgroundColor,
          ),
        };
      });
      for (const section of SECTIONS) {
        const box = (await sectionOf(page, section).boundingBox())!;
        if (isPhone(page)) {
          expect(box.x).toBe(0);
          expect(box.width).toBe(width);
        } else {
          expect(box.x).toBeGreaterThan(100);
          expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1);
        }
      }
      if (isPhone(page)) {
        expect(look.sheet).toBe('rgba(0, 0, 0, 0)');
      } else {
        expect(look.sheetLightness).toBeGreaterThan(look.deskLightness);
      }
    });

    test('SEC-4 each section has its own address; opening it lands on the section, with its title below the header', async ({
      page,
    }) => {
      for (const [index, section] of SECTIONS.entries()) {
        // A new document each time, as when the address is opened from elsewhere
        await page.goto('about:blank');
        await openPage(page, `#${section.id}`);
        await expectSectionAtTop(page, index);
        const header = (await page.getByRole('banner').boundingBox())!;
        const title = (await sectionTitle(page, section).boundingBox())!;
        expect(title.y).toBeGreaterThan(header.y + header.height);
        await expect(sectionTitle(page, section)).toBeInViewport();
      }
    });

    test('TH-3 A6 MO-4 pointing at the seal shows its hint and tilts it a little over a moment on desktop; a phone shows neither', async ({
      page,
    }) => {
      const face = sealFace(page);
      const atRest = await face.evaluate(
        element => getComputedStyle(element).transform,
      );
      await seal(page).hover();
      const hint = tooltip(page, SEAL_HINT);
      if (isPhone(page)) {
        await nextFrames(page, 10);
        await expect(hint).toBeHidden();
        expect(
          await face.evaluate(element => getComputedStyle(element).transform),
        ).toBe(atRest);
        return;
      }
      await expectMotion(face, {name: 'transform', duration: 250});
      await expect(hint).toBeVisible();
      await expect
        .poll(() =>
          face.evaluate(element => getComputedStyle(element).transform),
        )
        .not.toBe(atRest);
    });

    test('MO-1 A1 A2 A3 a header link, the brand and a dot scroll smoothly to their section', async ({
      page,
    }) => {
      const scrollsSmoothly = (samples: number[], target: number) =>
        samples.some(
          scrollY =>
            Math.abs(scrollY - samples[0]) > 2 &&
            Math.abs(scrollY - target) > 2,
        );

      const toProjects = await clickAndTrackScroll(
        page,
        headerLinks(page).nth(2),
        1500,
      );
      await expectSectionAtTop(page, 2);
      await expectCurrent(page, 2);
      const projectsTop = (await scrollState(page)).scrollY;
      expect(scrollsSmoothly(toProjects, projectsTop)).toBe(true);

      const toWork = await clickAndTrackScroll(page, railDot(page, WORK), 1500);
      await expectSectionAtTop(page, 3);
      await expectCurrent(page, 3);
      expect(scrollsSmoothly(toWork, (await scrollState(page)).scrollY)).toBe(
        true,
      );

      const toTop = await clickAndTrackScroll(page, brand(page), 1500);
      await expect.poll(async () => (await scrollState(page)).scrollY).toBe(0);
      await expectCurrent(page, 0);
      await expect.poll(async () => (await readChrome(page)).fill).toBe(0);
      expect(scrollsSmoothly(toTop, 0)).toBe(true);
    });

    test('MO-3 A4 pressing the seal plays a stamp of about 0.4 s, then the seal is back as it was', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      // Measured with the pointer away from the seal, so it doesn't tilt
      const atRest = await sealFace(page).evaluate(
        element => getComputedStyle(element).transform,
      );
      await seal(page).click();
      await expectMotion(sealFace(page), {name: 'stamp', duration: 420});
      await expectTheme(page, otherTheme(start));
      await page.mouse.move(0, 0);
      await expect
        .poll(async () => (await motionsOn(sealFace(page))).length, {
          timeout: 2000,
        })
        .toBe(0);
      expect(
        await sealFace(page).evaluate(
          element => getComputedStyle(element).transform,
        ),
      ).toBe(atRest);
    });

    test('MO-5 pressing the seal fades every colour to the new theme together over about 0.45 s; a system change switches at once', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      await seal(page).click();
      const fades = (await motionsOnPage(page)).filter(
        ({name}) => name === 'background-color' || name === 'color',
      );
      expect(fades.length).toBeGreaterThan(5);
      expect(new Set(fades.map(({duration}) => duration))).toEqual(
        new Set([450]),
      );
      await expectTheme(page, otherTheme(start));

      // A system change, before any press, switches with no fade
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.emulateMedia({
        colorScheme: start === Theme.Ink ? 'light' : 'dark',
      });
      await expect.poll(() => pageIsInk(page)).toBe(start !== Theme.Ink);
      // Nothing fades: no colour transition plays anywhere on the page
      await nextFrames(page);
      expect(
        (await motionsOnPage(page)).filter(({name}) => /color/.test(name)),
      ).toEqual([]);
    });

    test('FW-1 the fireworks go off behind the content and never block a click', async ({
      page,
    }) => {
      const canvas = page.locator('canvas');
      await expect(canvas).toHaveCount(1);
      await expect.poll(() => drawnPixels(page)).toBeGreaterThan(0);
      const targets = [
        brand(page),
        headerLinks(page).nth(1),
        seal(page),
        railDot(page, CONTACT),
        sectionTitle(page, ABOUT),
      ];
      const centres = await Promise.all(
        targets.map(async target => {
          const box = (await target.boundingBox())!;
          return {x: box.x + box.width / 2, y: box.y + box.height / 2};
        }),
      );
      // A click on each lands on the page, never on the fireworks
      for (const point of centres) {
        expect(
          await page.evaluate(
            ({x, y}) => document.elementFromPoint(x, y)?.tagName,
            point,
          ),
        ).not.toBe('CANVAS');
      }
      // Behind: were the canvas to take clicks, the content would still be on top of it
      const width = page.viewportSize()!.width;
      const onTop = await page.evaluate(
        points => {
          const fireworks = document.querySelector('canvas')!;
          fireworks.style.pointerEvents = 'auto';
          const tags = points.map(
            ({x, y}) => document.elementFromPoint(x, y)?.tagName,
          );
          fireworks.style.pointerEvents = '';
          return tags;
        },
        [...centres, {x: width / 2, y: 500}],
      );
      expect(onTop).not.toContain('CANVAS');
      await headerLinks(page).nth(1).click();
      await expectSectionAtTop(page, 1);
    });

    test('FW-2 desktop: fireworks go off only in the margins beside the sheet; phone: anywhere but a section title, the header or the rail', async ({
      page,
    }) => {
      const width = page.viewportSize()!.width;
      const header = (await page.getByRole('banner').boundingBox())!;
      const railBox = (await rail(page).boundingBox())!;
      const title = (await sectionTitle(page, ABOUT).boundingBox())!;
      const sheet = (await page.locator('main').boundingBox())!;
      let inMargins = 0;
      for (let frame = 0; frame < 40; frame++) {
        await nextFrames(page, 3);
        if (isPhone(page)) {
          expect(await drawnPixels(page, header)).toBe(0);
          expect(
            await drawnPixels(page, {
              ...railBox,
              x: railBox.x - 4,
              width: railBox.width + 8,
            }),
          ).toBe(0);
          expect(await drawnPixels(page, title)).toBe(0);
        } else {
          expect(
            await drawnPixels(page, {
              x: sheet.x,
              y: 0,
              width: sheet.width,
              height: 800,
            }),
          ).toBe(0);
          expect(await drawnPixels(page, header)).toBe(0);
          inMargins += await drawnPixels(page, {
            x: 0,
            y: 0,
            width: sheet.x,
            height: 800,
          });
          inMargins += await drawnPixels(page, {
            x: sheet.x + sheet.width,
            y: 0,
            width: width - sheet.x - sheet.width,
            height: 800,
          });
        }
      }
      if (!isPhone(page)) expect(inMargins).toBeGreaterThan(0);
    });

    test('MO-2 fireworks keep going off: each rises, bursts and fades, and new ones follow', async ({
      page,
    }) => {
      await expect.poll(() => drawnPixels(page)).toBeGreaterThan(0);
      const snapshot = () =>
        page.evaluate(() => {
          const canvas = document.querySelector('canvas')!;
          return canvas.toDataURL();
        });
      const first = await snapshot();
      await page.waitForTimeout(300);
      expect(await snapshot()).not.toBe(first);
      // Still going after every firework of the first volley is gone
      await page.waitForTimeout(2000);
      expect(await drawnPixels(page)).toBeGreaterThan(0);
    });

    test('R1 a section becomes current when it reaches the upper half of the window; at the bottom the last section is current', async ({
      page,
    }) => {
      await scrollSectionTo(page, 2, CURRENT_SECTION_LINE + 0.15);
      await expectCurrent(page, 1);
      await scrollSectionTo(page, 2, CURRENT_SECTION_LINE - 0.15);
      await expectCurrent(page, 2);

      // A short last section never reaches the upper half, but is current at the bottom
      await sectionOf(page, CONTACT).evaluate(element => {
        (element as HTMLElement).style.minHeight = '30vh';
      });
      const {maxScroll} = await scrollState(page);
      await scrollToInstantly(page, maxScroll);
      await expectCurrent(page, LAST_INDEX);
    });

    test('R2 the page only scrolls up and down, never sideways', async ({
      page,
    }) => {
      await page.evaluate(() =>
        window.scrollTo({left: 200, top: 0, behavior: 'instant'}),
      );
      await nextFrames(page);
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    });

    test('R3 the page stops wherever you stop scrolling, never pulled to the start of a section', async ({
      page,
    }) => {
      for (const share of [0.3, 0.55, 0.8]) {
        await scrollSectionTo(page, 2, share);
        const stopped = (await scrollState(page)).scrollY;
        await page.waitForTimeout(500);
        expect((await scrollState(page)).scrollY).toBe(stopped);
      }
    });
  });

  test.describe('under reduced motion', () => {
    test.use({reducedMotion: 'reduce'});
    test.beforeEach(async ({page}) => openPage(page));

    test('MO-1 a header link, the brand and a dot jump to their section at once', async ({
      page,
    }) => {
      const jumpsAtOnce = (samples: number[], target: number) =>
        samples.every(
          scrollY =>
            Math.abs(scrollY - samples[0]) <= 2 ||
            Math.abs(scrollY - target) <= 2,
        );
      for (const [target, index] of [
        [headerLinks(page).nth(2), 2],
        [railDot(page, WORK), 3],
        [brand(page), 0],
      ] as const) {
        const samples = await clickAndTrackScroll(page, target, 600);
        await expectSectionAtTop(page, index);
        expect(jumpsAtOnce(samples, (await scrollState(page)).scrollY)).toBe(
          true,
        );
      }
    });

    test('MO-2 FW-5 the fireworks stand still, drawn down the whole page, and scroll with it', async ({
      page,
    }) => {
      await expect.poll(() => drawnPixels(page)).toBeGreaterThan(0);
      const first = await page.evaluate(() =>
        document.querySelector('canvas')!.toDataURL(),
      );
      await page.waitForTimeout(600);
      expect(
        await page.evaluate(() =>
          document.querySelector('canvas')!.toDataURL(),
        ),
      ).toBe(first);

      // Scrolled 100px, the drawing has moved up by exactly 100px
      const matching = await page.evaluate(
        () =>
          new Promise<number>(resolve => {
            const canvas = document.querySelector('canvas')!;
            const context = canvas.getContext('2d')!;
            const ratio = canvas.width / window.innerWidth;
            const before = context.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            window.scrollBy({top: 100, behavior: 'instant'});
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const after = context.getImageData(
                  0,
                  0,
                  canvas.width,
                  canvas.height,
                ).data;
                const shift = Math.round(100 * ratio);
                const rowLength = canvas.width * 4;
                let drawn = 0;
                let same = 0;
                for (let row = 0; row < canvas.height - shift; row++) {
                  for (let column = 3; column < rowLength; column += 4) {
                    const was = before[(row + shift) * rowLength + column];
                    const now = after[row * rowLength + column];
                    if (was === 0 && now === 0) continue;
                    drawn++;
                    if (Math.abs(was - now) <= 2) same++;
                  }
                }
                resolve(drawn === 0 ? 0 : same / drawn);
              }),
            );
          }),
      );
      expect(matching).toBeGreaterThan(0.98);

      // The page is covered from top to bottom
      for (const [index] of SECTIONS.entries()) {
        await scrollSectionTo(page, index, 0);
        await nextFrames(page);
        expect(await drawnPixels(page)).toBeGreaterThan(0);
      }
    });

    test('FW-2 still fireworks keep to the margins on desktop, and off the titles, the header and the rail on a phone', async ({
      page,
    }) => {
      await expect.poll(() => drawnPixels(page)).toBeGreaterThan(0);
      const sheet = (await page.locator('main').boundingBox())!;
      for (const [index, section] of SECTIONS.entries()) {
        await scrollSectionTo(page, index, 0.2);
        await nextFrames(page);
        if (isPhone(page)) {
          const title = (await sectionTitle(page, section).boundingBox())!;
          const railBox = (await rail(page).boundingBox())!;
          expect(await drawnPixels(page, title)).toBe(0);
          expect(
            await drawnPixels(page, {
              ...railBox,
              x: railBox.x - 4,
              width: railBox.width + 8,
            }),
          ).toBe(0);
        } else {
          expect(
            await drawnPixels(page, {
              x: sheet.x,
              y: 0,
              width: sheet.width,
              height: 800,
            }),
          ).toBe(0);
        }
      }
      if (isPhone(page)) {
        await scrollToInstantly(page, 0);
        await nextFrames(page);
        const header = (await page.getByRole('banner').boundingBox())!;
        expect(await drawnPixels(page, header)).toBe(0);
      }
    });

    test('TH-2 MO-5 pressing the seal switches the whole page at once, and the fireworks on screen change colour with it', async ({
      page,
    }) => {
      const start = await systemTheme(page);
      await expect.poll(() => drawnPixels(page)).toBeGreaterThan(0);
      const lightnessBefore = await fireworksLightness(page);
      await seal(page).click();
      expect(await motionsOnPage(page)).toEqual([]);
      expect(await pageIsInk(page)).toBe(start !== Theme.Ink);
      await expectTheme(page, otherTheme(start));
      await nextFrames(page);
      const lightnessAfter = await fireworksLightness(page);
      if (start === Theme.Paper) {
        expect(lightnessAfter).toBeGreaterThan(lightnessBefore + 0.05);
      } else {
        expect(lightnessAfter).toBeLessThan(lightnessBefore - 0.05);
      }
    });

    test('MO-3 MO-4 the seal plays no stamp; on desktop it still tilts when pointed at, without the animation', async ({
      page,
    }) => {
      const face = sealFace(page);
      const atRest = await face.evaluate(
        element => getComputedStyle(element).transform,
      );
      await seal(page).hover();
      if (!isPhone(page)) {
        await expect
          .poll(() =>
            face.evaluate(element => getComputedStyle(element).transform),
          )
          .not.toBe(atRest);
      }
      expect(await motionsOn(face)).toEqual([]);
      await seal(page).click();
      expect(await motionsOn(face)).toEqual([]);
    });

    test('MO-6 MO-7 MO-8 a dot name, a link darkening and a dot change all happen at once', async ({
      page,
    }) => {
      if (!isPhone(page)) {
        await railDot(page, PROJECTS).hover();
        const name = tooltip(page, railName(2, PROJECTS));
        await expect(name).toBeVisible();
        expect(await motionsOn(name)).toEqual([]);
        const link = headerLinks(page).nth(3);
        await link.hover();
        expect(await motionsOn(link)).toEqual([]);
        expect((await readChrome(page)).links[3].dark).toBe(true);
        await page.mouse.move(0, 0);
      }
      await scrollSectionTo(page, 1, 0);
      await expectCurrent(page, 1);
      expect(await motionsOn(railDot(page, WORKBENCH).locator('span'))).toEqual(
        [],
      );
      const {dots} = await readChrome(page);
      expect(dots[1].size).toBeGreaterThan(dots[0].size);
    });
  });

  test('J1 J2 reading the page: scroll, jump by link and dot, switch theme, back to the top, reload', async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: 'light'});
    await openPage(page);

    await test.step('open the page: paper, About current, the fill empty', async () => {
      await expectTheme(page, Theme.Paper);
      await expectCurrent(page, 0);
      expect((await readChrome(page)).fill).toBe(0);
      if (isPhone(page)) {
        await expect(brand(page).getByText(BRAND_NAME)).toBeHidden();
      }
    });

    await test.step('scroll down one window: Mars Workbench current, Product underlined, the first dot passed', async () => {
      const {viewportHeight} = await scrollState(page);
      await scrollToInstantly(page, viewportHeight);
      await expectCurrent(page, 1);
      const {links, dots} = await readChrome(page);
      expect(links[1]).toMatchObject({
        text: WORKBENCH.navLabel,
        underlined: true,
      });
      expect(dots[0].filled).toBe(true);
    });

    await test.step('click Projects in the header: Projects at the top and current', async () => {
      await headerLinks(page)
        .getByText(PROJECTS.navLabel, {exact: true})
        .click();
      await expectSectionAtTop(page, 2);
      await expectCurrent(page, 2);
    });

    if (!isPhone(page)) {
      await test.step('point at the fourth dot: it shows 04 Work', async () => {
        await railDot(page, WORK).hover();
        await expect(tooltip(page, railName(3, WORK))).toBeVisible();
      });
    }

    await test.step('click the fourth dot: Work at the top and current', async () => {
      await railDot(page, WORK).click();
      await expectSectionAtTop(page, 3);
      await expectCurrent(page, 3);
    });

    await test.step('click the seal: the page is in ink, and the seal shows 纸', async () => {
      await seal(page).click();
      await expectTheme(page, Theme.Ink);
    });

    await test.step('scroll to the bottom: Contact current, the fill full', async () => {
      const {maxScroll} = await scrollState(page);
      await scrollToInstantly(page, maxScroll);
      await expectCurrent(page, LAST_INDEX);
      await expect
        .poll(async () => (await readChrome(page)).fill)
        .toBeCloseTo(1, 2);
    });

    await test.step('click the brand: About at the top, the fill empty', async () => {
      await brand(page).click();
      await expect.poll(async () => (await scrollState(page)).scrollY).toBe(0);
      await expectCurrent(page, 0);
      await expect.poll(async () => (await readChrome(page)).fill).toBe(0);
    });

    await test.step('reload: the page is in paper again', async () => {
      await page.reload();
      await expectTheme(page, Theme.Paper);
    });
  });
});
