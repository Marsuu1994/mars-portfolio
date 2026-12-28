// Spec: design/specs/home.md
// Spec: design/specs/common/page-skeleton.md
//
// The page's journeys, plus what only a real page load shows: the page as the
// server sends it, before any script runs, and an address opened afresh.
// Everything else is held by the component and unit tests
// (`.claude/rules/common/tests.md › Which layer`).
import {type Page, expect} from '@playwright/test';
import {Theme} from '../src/components/ui/theme/currentTheme';
import {SECTIONS} from '../src/content/sections';
import {
  HOME_PATH,
  brand,
  expectCurrent,
  fillShare,
  headerLinks,
  isPhone,
  openHomePage,
  pageIsInk,
  rail,
  railDot,
  seal,
  dotsFilled,
  expectAtBottom,
  sealCharacter,
  sectionTitle,
  sectionTop,
  test,
  tooltip,
} from '../test/homePage';

const [, , , WORK] = SECTIONS;
const LAST_INDEX = SECTIONS.length - 1;

/** What the seal says in each theme, as the spec writes it (TH-1) */
const SEAL_GLYPH: Record<Theme, string> = {
  [Theme.Paper]: '墨',
  [Theme.Ink]: '纸',
};

/** Each section's address, as the spec writes it (SEC-9) */
const ADDRESSES = ['#about', '#workbench', '#projects', '#work', '#contact'];

const otherTheme = (theme: Theme) =>
  theme === Theme.Ink ? Theme.Paper : Theme.Ink;

/** Wait until the page shows `theme`, with the seal saying so. */
const expectTheme = async (page: Page, theme: Theme) => {
  await expect.poll(() => pageIsInk(page)).toBe(theme === Theme.Ink);
  await expect(sealCharacter(page, SEAL_GLYPH[theme])).toBeVisible();
  await expect(sealCharacter(page, SEAL_GLYPH[otherTheme(theme)])).toBeHidden();
};

const expectSectionAtTop = (page: Page, index: number) =>
  expect
    .poll(async () => Math.abs(await sectionTop(page, SECTIONS[index])))
    .toBeLessThan(2);

const scrollTo = (page: Page, top: number) =>
  page.evaluate(
    target => window.scrollTo({top: target, behavior: 'instant'}),
    top,
  );

test('home:J1 home:J1-1 home:J1-2 home:J1-3 home:J1-4 home:J1-5 home:J1-6 home:J1-7 home:J1-8 home:J1-9 home:J2 home:J2-1 home:J2-2 home:J2-3 home:J2-4 reading the page: scroll, jump by link and dot, switch theme, to Contact, back to the top, reload', async ({
  page,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await openHomePage(page);

  // A phone has no rail (RL-1), so no step looks at the fill or a dot there
  const desktop = !isPhone(page);

  await test.step('open the page: paper, About current, the fill empty', async () => {
    await expectTheme(page, Theme.Paper);
    await expectCurrent(page, 0);
    if (desktop) expect(await fillShare(page)).toBe(0);
    // On a phone there is no rail to look at or point at (J2-1, J2-3)
    else await expect(rail(page)).toHaveCount(0);
    await expect(brand(page).getByText('Mars', {exact: true})).toBeVisible({
      visible: !isPhone(page),
    });
  });

  await test.step('home:A7 scroll down one window: Mars Workbench is current, so Product is underlined, and the first dot is passed', async () => {
    await scrollTo(page, page.viewportSize()!.height);
    await expectCurrent(page, 1);
    await expect(headerLinks(page).nth(1)).toHaveText('Product');
    if (desktop) expect((await dotsFilled(page))[0]).toBe(true);
  });

  await test.step('home:A1 click Projects in the header: Projects is at the top and current', async () => {
    await headerLinks(page).getByText('Projects', {exact: true}).click();
    await expectSectionAtTop(page, 2);
    await expectCurrent(page, 2);
  });

  if (desktop) {
    await test.step('home:A5 point at the fourth dot: it shows 04 Work', async () => {
      await railDot(page, WORK).hover();
      await expect(tooltip(page, '04 Work')).toBeVisible();
    });

    await test.step('home:A3 click the fourth dot: Work is at the top and current', async () => {
      await railDot(page, WORK).click();
      await expectSectionAtTop(page, 3);
      await expectCurrent(page, 3);
    });
  } else {
    await test.step('home:A1 click Work in the header: Work is at the top and current', async () => {
      await headerLinks(page).getByText('Work', {exact: true}).click();
      await expectSectionAtTop(page, 3);
      await expectCurrent(page, 3);
    });
  }

  await test.step('page-skeleton:A1 click the seal: the page is in ink, and the seal shows 纸', async () => {
    await seal(page).click();
    await expectTheme(page, Theme.Ink);
  });

  await test.step('home:A1 click Contact in the header: the page is at the bottom, Contact is current, and the fill is full', async () => {
    await headerLinks(page).getByText('Contact', {exact: true}).click();
    await expectAtBottom(page);
    await expectCurrent(page, LAST_INDEX);
    if (desktop) await expect.poll(() => fillShare(page)).toBeCloseTo(1, 2);
  });

  await test.step('home:A2 click the brand: About is at the top, and the fill is empty', async () => {
    await brand(page).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expectCurrent(page, 0);
    if (desktop) await expect.poll(() => fillShare(page)).toBe(0);
  });

  await test.step('page-skeleton:ST-4-2 reload: the page is in paper again', async () => {
    await page.reload();
    await expectTheme(page, Theme.Paper);
  });
});

test('page-skeleton:ST-1 page-skeleton:ST-1-1 page-skeleton:ST-1-2 page-skeleton:TH-1 before any script runs, the page and the seal already show the system theme', async ({
  browser,
  page,
}) => {
  for (const theme of [Theme.Paper, Theme.Ink]) {
    const serverOnly = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: theme === Theme.Ink ? 'dark' : 'light',
      viewport: page.viewportSize(),
    });
    const firstPaint = await serverOnly.newPage();
    await firstPaint.goto(
      new URL(HOME_PATH, test.info().project.use.baseURL).toString(),
    );
    await expectTheme(firstPaint, theme);
    await serverOnly.close();
  }
});

test('home:SEC-9 home:SEC-9-1 home:SEC-9-2 home:SEC-9-3 opening a section address lands on that section: #about at the top of the page, #contact at the bottom with its title in the lower half of the window, any other with its title just below the header', async ({
  page,
}) => {
  for (const [index, section] of SECTIONS.entries()) {
    // A new document each time, as when the address is opened from elsewhere
    await page.goto('about:blank');
    await openHomePage(page, ADDRESSES[index]);
    if (index === 0) {
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      continue;
    }
    if (index === LAST_INDEX) {
      await expectAtBottom(page);
      const {y: titleTop} = (await sectionTitle(page, section).boundingBox())!;
      expect(titleTop).toBeGreaterThan(page.viewportSize()!.height / 2);
    } else {
      await expectSectionAtTop(page, index);
    }
    const {y: headerTop, height: headerHeight} = (await page
      .getByRole('banner')
      .boundingBox())!;
    const {y: titleTop} = (await sectionTitle(page, section).boundingBox())!;
    expect(titleTop).toBeGreaterThan(headerTop + headerHeight);
    await expect(sectionTitle(page, section)).toBeInViewport();
  }
});
