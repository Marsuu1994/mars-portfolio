// Spec: design/specs/about-section.md
//
// About's journeys, plus what only a real page load shows: the punchline's
// lines, which depend on the fonts the build serves (component tests get only
// their fallbacks, `.claude/rules/project/tests.md › Component`). Everything else is held by
// the component tests (`.claude/rules/common/tests.md › Which layer`).
import {type Page, expect} from '@playwright/test';
import {ROLE_WORDS_LABEL} from '../src/components/site/about-section/constants';
import {SECTIONS} from '../src/content/sections';
import {
  isPhone,
  openHomePage,
  pageIsInk,
  seal,
  sectionOf,
  sectionTitle,
  test,
} from '../test/homePage';

const [ABOUT, WORKBENCH] = SECTIONS;

/** What About shows, as the spec writes it (Context, ROLE-1) */
const NAME = 'Liangjun (Mars) Chu';
const PUNCHLINE =
  'Crafting artifacts on an eternal journey of self exploration';
const ROLE_WORDS = [
  'software engineer',
  'pragmatic perfectionist',
  'critical thinker',
  'code artist',
  'raver',
];

const roleItems = (page: Page) =>
  page.getByRole('list', {name: ROLE_WORDS_LABEL}).getByRole('listitem');
const punchline = (page: Page) =>
  sectionOf(page, ABOUT).getByText(PUNCHLINE, {exact: true});
const raver = (page: Page) =>
  roleItems(page).last().getByText(ROLE_WORDS[4], {exact: true});
const criticalThinker = (page: Page) =>
  roleItems(page).nth(2).getByText(ROLE_WORDS[2], {exact: true});
const perfectionist = (page: Page) =>
  roleItems(page).nth(1).getByText('perfectionist', {exact: true});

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

/** Where the grey wash's patches are now, sideways */
const washOffsets = (page: Page) =>
  criticalThinker(page).evaluate(
    word => getComputedStyle(word).backgroundPositionX,
  );

/** The grey wash drifts: it is somewhere else a moment later. */
const expectWashDrifting = async (page: Page) => {
  const first = await washOffsets(page);
  await expect.poll(() => washOffsets(page)).not.toBe(first);
};

/** The rainbow flows: it is somewhere else a moment later. */
const expectRainbowFlowing = async (page: Page) => {
  const first = await rainbowOffset(page);
  await expect.poll(() => rainbowOffset(page)).not.toBe(first);
};

test('about-section:J1 about-section:J1-4 about-section:J1-5 about-section:J1-6 about-section:J2 about-section:J2-1 opening the page: About shows its name, punchline and role words, the rainbow flows and the grey wash drifts, and its colours follow the theme', async ({
  page,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await openHomePage(page);

  await test.step('about-section:J1-4 about-section:J2-1 open the page: About shows the name, the punchline and the role words, and the Mars Workbench title shows in full below it', async () => {
    await expect(page.getByRole('heading', {level: 1})).toHaveText(NAME);
    await expect(punchline(page)).toBeVisible();
    expect(await lineCount(page)).toBe(isPhone(page) ? 2 : 1);
    await expect(roleItems(page)).toHaveText(ROLE_WORDS);
    for (const item of await roleItems(page).all()) {
      await expect(item).toBeVisible();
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

  await test.step('about-section:J1-5 the rainbow flows through raver, and the grey wash drifts through critical thinker', async () => {
    await expectRainbowFlowing(page);
    await expectWashDrifting(page);
  });

  await test.step("about-section:J1-6 click the seal: the page is in ink, About's colours change with it, and the rainbow and the grey wash keep moving", async () => {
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
    await expectWashDrifting(page);
  });
});

test('about-section:PUN-2 about-section:PUN-2-1 about-section:PUN-2-2 the punchline takes one line on desktop and two on a phone, at any width', async ({
  page,
}) => {
  const {height} = page.viewportSize()!;
  // The phone's layout runs up to 899 wide, the desktop's from 900
  const widths = isPhone(page)
    ? [360, 390, 430, 600, 899]
    : [900, 960, 1024, 1280, 1440, 1920];
  await openHomePage(page);
  for (const width of widths) {
    await page.setViewportSize({width, height});
    await expect.poll(() => lineCount(page)).toBe(isPhone(page) ? 2 : 1);
  }
});

test('about-section:PUN-1 about-section:ROLE-1-1 about-section:ROLE-1-4 about-section:ROLE-1-6 the punchline is drawn in a serif, software engineer in square pixel letters, perfectionist in carved capitals on its guide lines and code artist in an elegant serif italic, in the faces the build serves', async ({
  page,
}) => {
  await openHomePage(page);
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
    face: 'sourceSerif',
    loaded: true,
  });
  const words = roleItems(page);
  // next/font names a local font after the variable that loads it
  expect(await words.nth(0).getByText(ROLE_WORDS[0]).evaluate(faceOf)).toEqual({
    face: 'monocraftFont',
    loaded: true,
  });
  expect(await words.nth(3).getByText(ROLE_WORDS[3]).evaluate(faceOf)).toEqual({
    face: 'cormorant',
    loaded: true,
  });
  expect(await perfectionist(page).evaluate(faceOf)).toEqual({
    face: 'cinzelFont',
    loaded: true,
  });
  // In Cinzel, the guide lines fall at the top of perfectionist's letters and at their foot
  const {lines, top, baseline} = await perfectionist(page).evaluate(word => {
    const box = word.getBoundingClientRect();
    const before = getComputedStyle(word, '::before');
    const linesTop = box.top + parseFloat(before.top);
    // The baseline: where an empty box set on the word's line sits
    const probe = document.createElement('span');
    probe.style.display = 'inline-block';
    probe.style.height = '0';
    word.append(probe);
    const foot = probe.getBoundingClientRect().bottom;
    probe.remove();
    // The letters' top, from how far the word's ink rises above the baseline
    const {fontStyle, fontWeight, fontSize, fontFamily} =
      getComputedStyle(word);
    const context = document.createElement('canvas').getContext('2d')!;
    context.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    const rise = context.measureText(
      word.textContent ?? '',
    ).actualBoundingBoxAscent;
    return {
      lines: before.backgroundPositionY
        .split(',')
        .map(offset => linesTop + parseFloat(offset)),
      top: foot - rise,
      baseline: foot,
    };
  });
  const [upper, lower] = lines;
  expect(Math.abs(upper - top)).toBeLessThan(1.5);
  expect(Math.abs(lower - baseline)).toBeLessThan(1.5);
});
