// Spec: design/specs/about-section.md
//
// About's journeys, plus what only a real page load shows: the punchline's
// lines, which depend on the fonts the build serves (component tests get only
// their fallbacks, test/README.md › Component). Everything else is held by
// the component tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {ROLE_WORDS_LABEL} from '../src/components/site/about-section/constants';
import {SECTIONS} from '../src/content/sections';
import {
  V1_PATH,
  isPhone,
  pageIsInk,
  seal,
  sectionOf,
  sectionTitle,
  test,
} from '../test/v1Page';

const [ABOUT, WORKBENCH] = SECTIONS;

/** What About shows, as the spec writes it (Context, ROLE-1) */
const NAME = 'Liangjun (Mars) Chu';
const PUNCHLINE =
  'Crafting artifacts on an eternal journey of self exploration';
const ROLE_WORDS = [
  'software engineer',
  'imperfect perfectionist',
  'pragmatic thinker',
  'code artist',
  'raver',
];

const roleItems = (page: Page) =>
  page.getByRole('list', {name: ROLE_WORDS_LABEL}).getByRole('listitem');
const punchline = (page: Page) =>
  sectionOf(page, ABOUT).getByText(PUNCHLINE, {exact: true});
const raver = (page: Page) =>
  roleItems(page).last().getByText(ROLE_WORDS[4], {exact: true});

/** How many lines a block of text takes, from where its words are drawn */
const lineCount = (page: Page) =>
  punchline(page).evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return new Set(
      Array.from(range.getClientRects())
        .filter(({width}) => width > 0)
        .map(({top}) => Math.round(top)),
    ).size;
  });

/** Where raver's rainbow is now, sideways, in pixels */
const rainbowOffset = (page: Page) =>
  raver(page).evaluate(word =>
    parseFloat(getComputedStyle(word).backgroundPositionX),
  );

/** The rainbow flows: it is somewhere else a moment later. */
const expectRainbowFlowing = async (page: Page) => {
  const first = await rainbowOffset(page);
  await expect.poll(() => rainbowOffset(page)).not.toBe(first);
};

const openPage = async (page: Page) => {
  await page.goto(V1_PATH);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
};

test('J1 J2 opening the page: About shows its name, punchline and role words, the rainbow flows, and its colours follow the theme', async ({
  page,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await openPage(page);

  await test.step('open the page: About shows the name, the punchline and the role words, and the Mars Workbench title shows in full below it', async () => {
    await expect(page.getByRole('heading', {level: 1})).toHaveText(NAME);
    await expect(punchline(page)).toBeVisible();
    expect(await lineCount(page)).toBe(isPhone(page) ? 2 : 1);
    await expect(roleItems(page)).toHaveCount(ROLE_WORDS.length);
    for (const [index, word] of ROLE_WORDS.entries()) {
      await expect(
        roleItems(page).nth(index).getByText(word, {exact: true}).first(),
      ).toBeVisible();
    }
    const tops = await roleItems(page).evaluateAll(items =>
      items.map(item => Math.round(item.getBoundingClientRect().top)),
    );
    if (isPhone(page)) {
      // One to a line
      expect(new Set(tops).size).toBe(ROLE_WORDS.length);
    } else {
      // All on one line, give or take each lettering's own height
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(8);
    }
    await expect(sectionTitle(page, WORKBENCH)).toBeInViewport({ratio: 1});
  });

  await test.step('the rainbow flows through raver', async () => {
    await expectRainbowFlowing(page);
  });

  await test.step("click the seal: the page is in ink, About's colours change with it, and the rainbow keeps flowing", async () => {
    const nameColour = () =>
      page
        .getByRole('heading', {level: 1})
        .evaluate(name => getComputedStyle(name).color);
    const rainbow = () =>
      raver(page).evaluate(word => getComputedStyle(word).backgroundImage);
    const [paperName, paperRainbow] = [await nameColour(), await rainbow()];
    await seal(page).click();
    await expect.poll(() => pageIsInk(page)).toBe(true);
    await expect.poll(nameColour).not.toBe(paperName);
    await expect.poll(rainbow).not.toBe(paperRainbow);
    await expectRainbowFlowing(page);
  });
});

test('PUN-2 the punchline takes one line on desktop and two on a phone, at any width', async ({
  page,
}) => {
  const {height} = page.viewportSize()!;
  // The phone's layout runs up to 899 wide, the desktop's from 900
  const widths = isPhone(page)
    ? [360, 390, 430, 600, 899]
    : [900, 960, 1024, 1280, 1440, 1920];
  await openPage(page);
  for (const width of widths) {
    await page.setViewportSize({width, height});
    await expect.poll(() => lineCount(page)).toBe(isPhone(page) ? 2 : 1);
  }
});

test('PUN-1 ROLE-1 the punchline is drawn in a serif, software engineer in square pixel letters and code artist in an elegant serif italic, in the faces the build serves', async ({
  page,
}) => {
  await openPage(page);
  /** The face an element is drawn in, and whether the page has it loaded */
  const faceOf = (element: Element) => {
    const {fontFamily, fontStyle, fontWeight, fontSize} =
      getComputedStyle(element);
    const face = fontFamily.split(',')[0].replaceAll('"', '').trim();
    return {
      face,
      loaded: document.fonts.check(
        `${fontStyle} ${fontWeight} ${fontSize} "${face}"`,
        element.textContent ?? '',
      ),
    };
  };
  expect(await punchline(page).evaluate(faceOf)).toEqual({
    face: 'Source Serif 4',
    loaded: true,
  });
  const words = roleItems(page);
  // next/font names a local font after the variable that loads it
  expect(await words.nth(0).getByText(ROLE_WORDS[0]).evaluate(faceOf)).toEqual({
    face: 'monocraftFont',
    loaded: true,
  });
  expect(await words.nth(3).getByText(ROLE_WORDS[3]).evaluate(faceOf)).toEqual({
    face: 'Cormorant Garamond',
    loaded: true,
  });
});
