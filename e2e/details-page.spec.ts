// Spec: design/specs/details-page.md
// Spec: design/specs/common/page-skeleton.md
//
// The detail pages' journeys, plus what only a real page load shows: an
// address no case has, the page's tab, and the home page opening at the spot
// left before React's scripts run. Everything else is held by the
// component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTIONS, type Section} from '../src/content/sections';
import {SPOT_KEY} from '../src/components/ui/spot-left/constants';
import {BACK_TO} from '../src/components/site/details-page/constants';
import {HOME_PATH, openHomePage, sectionTitle, test} from '../test/homePage';

const [, WORKBENCH, PROJECTS, WORK] = SECTIONS;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

/** The way back above the head, by its words without the arrow (BACK-1-1) */
const wayBack = (page: Page, label: string) =>
  page.getByRole('link', {name: label, exact: true});
/** The way back at the page's end (BACK-1-2) */
const wayBackAtEnd = (page: Page, label: string) =>
  page.getByRole('link', {name: `${BACK_TO} ${label}`, exact: true});

/** The spot the home page was left at, as View more kept it */
const spotLeft = async (page: Page) =>
  Number(await page.evaluate(key => sessionStorage.getItem(key), SPOT_KEY));

/** Wait until the home page is open at the spot left (A2) */
const expectAtSpot = async (page: Page, spot: number) => {
  await expect(page).toHaveURL(HOME_PATH);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(spot, -1);
};

/** More from, by its heading (MORE-1) */
const moreFrom = (page: Page, heading: string) =>
  page.getByRole('navigation', {name: heading});

/** Wait until a page's title is in place, at the top of the window, and its links run their scripts */
const expectOpenedAtTop = async (page: Page, path: string, title: string) => {
  await expect(page).toHaveURL(path);
  await expect(
    page.getByRole('heading', {level: 1, name: title}),
  ).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await waitUntilRunning(page);
};

/**
 * Wait until React has taken over the page, so a way back clicked now goes to
 * the spot left; a click before that follows the link to the section. The
 * page shows no sign of it, so this reads the marker React leaves on a link.
 */
const waitUntilRunning = (page: Page) =>
  page.waitForFunction(() => {
    const link = document.querySelector('main a');
    return (
      link !== null &&
      Object.keys(link).some(key => key.startsWith('__reactProps'))
    );
  });

/** Wait until a section's title sits just below the header (home.md SEC-9-3) */
const expectSectionBelowHeader = async (page: Page, section: Section) => {
  await expect(page).toHaveURL(`${HOME_PATH}#${section.id}`);
  await expect
    .poll(async () => {
      const header = await page.getByRole('banner').boundingBox();
      const title = await sectionTitle(page, section).boundingBox();
      const gap = title!.y - (header!.y + header!.height);
      return gap > 0 && gap < 80;
    })
    .toBe(true);
};

/** Scroll to a section and press View more on one of its boxes */
const openFromBox = async (page: Page, section: Section, name: string) => {
  await sectionTitle(page, section).scrollIntoViewIfNeeded();
  await box(page, name).getByRole('link', {name: 'View more'}).click();
};

test('details-page:J1 details-page:J1-1 details-page:J1-2 details-page:J1-3 details-page:J1-4 details-page:J1-5 details-page:J1-6 details-page:J1-7 details-page:J1-8 details-page:J2 reading the cases: from a box to its page, across its section, and back to where you left', async ({
  page,
}) => {
  await openHomePage(page);
  let spot = 0;

  await test.step('details-page:A1 click View more on the Engineering card: its page opens at its top', async () => {
    await openFromBox(page, WORKBENCH, 'Engineering');
    await expectOpenedAtTop(
      page,
      '/details/spec-bound-autonomy',
      'Spec-Bound Autonomy',
    );
    spot = await spotLeft(page);
    expect(spot).toBeGreaterThan(0);
  });

  await test.step('scroll to the end: More from Mars Workbench shows the other three cases', async () => {
    const more = moreFrom(page, 'More from Mars Workbench');
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(3);
  });

  await test.step('details-page:A3 click Where should the app go?: its page opens at its top', async () => {
    await moreFrom(page, 'More from Mars Workbench')
      .getByRole('link', {name: /Where should the app go\?/})
      .click();
    await expectOpenedAtTop(
      page,
      '/details/future-directions',
      'Where should the app go?',
    );
  });

  await test.step('details-page:A2 details-page:R1 click the way back above the head: the home page opens at the spot left, though another case came between', async () => {
    await wayBack(page, 'Mars Workbench').click();
    await expectAtSpot(page, spot);
  });

  await test.step('details-page:A1 click View more on the Diary to Paint box: its page opens, with the other three projects', async () => {
    await openFromBox(page, PROJECTS, 'Diary to Paint');
    await expectOpenedAtTop(
      page,
      '/details/diary-to-paint',
      'Painting what I wrote down',
    );
    spot = await spotLeft(page);
    await expect(
      moreFrom(page, 'More from my projects').getByRole('link'),
    ).toHaveCount(3);
  });

  await test.step('details-page:A2 details-page:A1 click the way back at the page’s end: the home page opens at the spot left; then View more on the Systems box: its page opens, with the other two cases', async () => {
    await wayBackAtEnd(page, 'Projects').click();
    await expectAtSpot(page, spot);
    await openFromBox(page, WORK, 'Systems - Email V2');
    await expectOpenedAtTop(
      page,
      '/details/email-v2',
      'From side quest to migration',
    );
    await expect(
      moreFrom(page, 'More from my work').getByRole('link'),
    ).toHaveCount(2);
  });

  await test.step('details-page:A4 click the brand: the home page opens at its top', async () => {
    await page.getByRole('link', {name: 'Mars, home page'}).click();
    await expect(page).toHaveURL(HOME_PATH);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    // The home page forgets the spot from the Systems box as it opens
    await expect
      .poll(() => page.evaluate(key => sessionStorage.getItem(key), SPOT_KEY))
      .toBeNull();
  });

  await test.step('details-page:A2 open a case’s page from its address and click the way back: the home page opens at Work', async () => {
    await page.goto('/details/risk-dashboard');
    await waitUntilRunning(page);
    await wayBack(page, 'Work').click();
    await expectSectionBelowHeader(page, WORK);
  });
});

test('details-page:R2 a detail page opened in another tab has no spot left: its way back leads to the section', async ({
  page,
  context,
}) => {
  await openHomePage(page);
  await openFromBox(page, WORK, 'Systems - Email V2');
  await expectOpenedAtTop(
    page,
    '/details/email-v2',
    'From side quest to migration',
  );
  expect(await spotLeft(page)).toBeGreaterThan(0);

  const otherTab = await context.newPage();
  await otherTab.goto('/details/email-v2');
  await waitUntilRunning(otherTab);
  await wayBack(otherTab, 'Work').click();
  await expectSectionBelowHeader(otherTab, WORK);
});

test.describe('the theme picked, before React runs', () => {
  // The test refuses React's script files, so the browser logs each refusal
  // in the console, and this test checks the theme instead
  test.use({expectedConsoleErrors: [/Failed to load resource/]});

  test('page-skeleton:ST-4 page-skeleton:ST-4-1 page-skeleton:ST-4-2 a theme picked on the home page stays on the pages the tab opens next, from their first paint, until a reload', async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: 'light'});
    await openHomePage(page);
    await page.getByRole('banner').getByRole('button').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');

    // From here on React's script files never reach the browser: only the
    // page's own head script can set its theme. The script below stores, in
    // the tab's session storage, the theme each page has once the page is read.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        sessionStorage.setItem(
          'theme-when-read',
          document.documentElement.getAttribute('data-theme') ?? 'system',
        );
      });
    });
    const themeWhenRead = async () => {
      await page.waitForLoadState('domcontentloaded');
      return page.evaluate(() => sessionStorage.getItem('theme-when-read'));
    };

    await box(page, 'Systems - Email V2')
      .getByRole('link', {name: 'View more'})
      .click();
    await expect(page).toHaveURL('/details/email-v2');
    expect(await themeWhenRead()).toBe('ink');

    await wayBack(page, 'Work').click();
    await expect(page).toHaveURL(`${HOME_PATH}#${WORK.id}`);
    expect(await themeWhenRead()).toBe('ink');

    await page.reload();
    expect(await themeWhenRead()).toBe('system');
  });
});

test.describe('the home page before React runs', () => {
  // The test refuses React's script files, so the browser logs each refusal
  // in the console, and this test checks the spot instead
  test.use({expectedConsoleErrors: [/Failed to load resource/]});

  test('details-page:A2 the way back opens the home page at the spot left at once, before React’s scripts run', async ({
    page,
  }) => {
    await openHomePage(page);
    await openFromBox(page, PROJECTS, 'Diary to Paint');
    await expectOpenedAtTop(
      page,
      '/details/diary-to-paint',
      'Painting what I wrote down',
    );
    const spot = await spotLeft(page);
    expect(spot).toBeGreaterThan(0);

    // From here on React's script files never reach the browser: only the
    // page's own inline script can open it at the spot. The script below
    // stores where the page is once the page is read, before any smooth scroll
    // could get there.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        sessionStorage.setItem('scroll-when-read', String(window.scrollY));
      });
    });
    await wayBack(page, 'Projects').click();
    await expect(page).toHaveURL(HOME_PATH);
    await page.waitForLoadState('domcontentloaded');
    const scrollWhenRead = await page.evaluate(() =>
      Number(sessionStorage.getItem('scroll-when-read')),
    );
    expect(scrollWhenRead).toBeCloseTo(spot, -1);
  });
});

test.describe('a missing page', () => {
  // The browser notes the 404 in the console: this test checks it instead
  test.use({expectedConsoleErrors: [/status of 404/]});

  test('details-page:ADDR-3 an address under /details/ that no case has shows the Not found page', async ({
    page,
  }) => {
    const response = await page.goto('/details/no-such-case');
    expect(response!.status()).toBe(404);
    await expect(page.getByText('This page could not be found.')).toBeVisible();
  });
});

test('details-page:ADDR-4 a detail page’s tab shows the case’s title followed by · Mars Chu', async ({
  page,
}) => {
  await page.goto('/details/risk-dashboard');
  await expect(page).toHaveTitle('Legacy, revived · Mars Chu');
});
