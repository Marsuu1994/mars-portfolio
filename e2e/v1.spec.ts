// Spec: design/specs/home.md
//
// The page's journeys, plus what only a real page load shows: the page as the
// server sends it, before any script runs, and an address opened afresh.
// Everything else is held by the component and unit tests (test/README.md ›
// Which layer).
import {type Page, expect} from '@playwright/test';
import {Theme} from '../src/components/ui/theme/currentTheme';
import {SECTIONS} from '../src/content/sections';
import {
  V1_PATH,
  brand,
  expectCurrent,
  fillShare,
  headerLinks,
  isPhone,
  pageIsInk,
  railDot,
  seal,
  dotsFilled,
  sealCharacter,
  sectionTitle,
  sectionTop,
  test,
  tooltip,
} from '../test/v1Page';

const [, , , WORK] = SECTIONS;
const LAST_INDEX = SECTIONS.length - 1;

/** What the seal says in each theme, as the spec writes it (TH-1) */
const SEAL_GLYPH: Record<Theme, string> = {
  [Theme.Paper]: '墨',
  [Theme.Ink]: '纸',
};

/** Each section's address, as the spec writes it (SEC-4) */
const ADDRESSES = ['#about', '#workbench', '#projects', '#work', '#contact'];

const otherTheme = (theme: Theme) =>
  theme === Theme.Ink ? Theme.Paper : Theme.Ink;

const openPage = async (page: Page, hash = '') => {
  await page.goto(`${V1_PATH}${hash}`);
  await page.waitForLoadState('networkidle');
};

/** Wait until the page shows `theme`, with the seal saying so. */
const expectTheme = async (page: Page, theme: Theme) => {
  await expect.poll(() => pageIsInk(page)).toBe(theme === Theme.Ink);
  await expect(sealCharacter(page, SEAL_GLYPH[theme])).toBeVisible();
  await expect(sealCharacter(page, SEAL_GLYPH[otherTheme(theme)])).toBeHidden();
};

/** Two of Contact's addresses, as the spec writes them (CT-4) */
const EMAIL_ADDRESS = 'cljmars@gmail.com';
const GITHUB_ADDRESS = 'github.com/marsuu1994';
const GITHUB_URL = 'https://github.com/marsuu1994';

/** Wait until the page is scrolled to its bottom. */
const expectAtBottom = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollHeight -
          window.innerHeight -
          window.scrollY,
      ),
    )
    .toBeLessThan(2);

const expectSectionAtTop = (page: Page, index: number) =>
  expect
    .poll(async () => Math.abs(await sectionTop(page, SECTIONS[index])))
    .toBeLessThan(2);

const scrollTo = (page: Page, top: number) =>
  page.evaluate(
    target => window.scrollTo({top: target, behavior: 'instant'}),
    top,
  );

test('J1 J2 reading the page: scroll, jump by link and dot, switch theme, reach Mars, back to the top, reload', async ({
  page,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await openPage(page);

  await test.step('open the page: paper, About current, the fill empty', async () => {
    await expectTheme(page, Theme.Paper);
    await expectCurrent(page, 0);
    expect(await fillShare(page)).toBe(0);
    await expect(brand(page).getByText('Mars', {exact: true})).toBeVisible({
      visible: !isPhone(page),
    });
  });

  await test.step('A7 scroll down one window: Mars Workbench is current, so Product is underlined, and the first dot is passed', async () => {
    await scrollTo(page, page.viewportSize()!.height);
    await expectCurrent(page, 1);
    await expect(headerLinks(page).nth(1)).toHaveText('Product');
    expect((await dotsFilled(page))[0]).toBe(true);
  });

  await test.step('A1 click Projects in the header: Projects is at the top and current', async () => {
    await headerLinks(page).getByText('Projects', {exact: true}).click();
    await expectSectionAtTop(page, 2);
    await expectCurrent(page, 2);
  });

  if (!isPhone(page)) {
    await test.step('A5 point at the fourth dot: it shows 04 Work', async () => {
      await railDot(page, WORK).hover();
      await expect(tooltip(page, '04 Work')).toBeVisible();
    });
  }

  await test.step('A3 click the fourth dot: Work is at the top and current', async () => {
    await railDot(page, WORK).click();
    await expectSectionAtTop(page, 3);
    await expectCurrent(page, 3);
  });

  await test.step('A4 click the seal: the page is in ink, and the seal shows 纸', async () => {
    await seal(page).click();
    await expectTheme(page, Theme.Ink);
  });

  await test.step('A1 click Contact in the header: the page is at the bottom, Contact is current, and the fill is full', async () => {
    await headerLinks(page).getByText('Contact', {exact: true}).click();
    await expectAtBottom(page);
    await expectCurrent(page, LAST_INDEX);
    await expect.poll(() => fillShare(page)).toBeCloseTo(1, 2);
  });

  const github = page.getByRole('link', {name: GITHUB_ADDRESS, exact: true});
  if (!isPhone(page)) {
    await test.step('A10 point at the GitHub address: it is underlined', async () => {
      await github.hover();
      await expect(github).toHaveCSS('text-decoration-line', 'underline');
    });
  }

  await test.step('A9 click the GitHub address: GitHub opens in a new tab, and the page stays where it was', async () => {
    // GitHub itself is stood in for, so the journey never leaves the test
    await page.context().route(GITHUB_URL, route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<title>GitHub</title>',
      }),
    );
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const [newTab] = await Promise.all([
      page.context().waitForEvent('page'),
      github.click(),
    ]);
    await newTab.waitForLoadState();
    expect(newTab.url()).toBe(GITHUB_URL);
    await newTab.close();
    expect(page.url()).toContain(V1_PATH);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });

  await test.step('A8 click the Email address: the browser hands a new email to Mars to the mail app', async () => {
    // The mail app is outside the browser: what reaches it is the mailto: navigation
    const handedOff = page.evaluate(
      () =>
        new Promise<string>(resolve =>
          document.addEventListener(
            'click',
            event => {
              const link = (event.target as Element).closest('a');
              event.preventDefault();
              resolve(link?.href ?? '');
            },
            {once: true},
          ),
        ),
    );
    await page.getByRole('link', {name: EMAIL_ADDRESS, exact: true}).click();
    expect(await handedOff).toBe(`mailto:${EMAIL_ADDRESS}`);
  });

  await test.step('A2 click the brand: About is at the top, and the fill is empty', async () => {
    await brand(page).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expectCurrent(page, 0);
    await expect.poll(() => fillShare(page)).toBe(0);
  });

  await test.step('ST-4 reload: the page is in paper again', async () => {
    await page.reload();
    await expectTheme(page, Theme.Paper);
  });
});

test('ST-1 TH-1 before any script runs, the page and the seal already show the system theme', async ({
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
      new URL(V1_PATH, test.info().project.use.baseURL).toString(),
    );
    await expectTheme(firstPaint, theme);
    await serverOnly.close();
  }
});

test('SEC-4 opening a section address lands on that section, with its title below the header; Contact at the bottom of the page, its title in the lower half of the window', async ({
  page,
}) => {
  for (const [index, section] of SECTIONS.entries()) {
    // A new document each time, as when the address is opened from elsewhere
    await page.goto('about:blank');
    await openPage(page, ADDRESSES[index]);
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
