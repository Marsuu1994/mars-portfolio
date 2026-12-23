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
import {DETAIL_GROUPS, detailHref} from '../src/content/details';
import {HOME_PATH, openHomePage, sectionTitle, test} from '../test/homePage';

const [, WORKBENCH, PROJECTS, WORK] = SECTIONS;
const [WORKBENCH_GROUP, PROJECTS_GROUP, WORK_GROUP] = DETAIL_GROUPS;
/** The cases the journeys open, by where their boxes sit in their sections */
const [, SECOND_PRODUCT_CASE] = WORKBENCH_GROUP.entries;
const [, SECOND_PROJECT] = PROJECTS_GROUP.entries;
const [FIRST_WORK_CASE, SECOND_WORK_CASE] = WORK_GROUP.entries;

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
 * Wait until React has taken over the page, so a click now runs its script: a
 * way back goes to the spot left, View more keeps the spot, the seal picks a
 * theme. A click before that only follows a link, or does nothing. The page
 * shows no sign of it, so this reads the marker React leaves on a link.
 */
const waitUntilRunning = (page: Page) =>
  page.waitForFunction(() => {
    const link = document.querySelector('main a');
    return (
      link !== null &&
      Object.keys(link).some(key => key.startsWith('__reactProps'))
    );
  });

/** Open the home page, and wait until React runs it */
const openRunningHomePage = async (page: Page) => {
  await openHomePage(page);
  await waitUntilRunning(page);
};

/** Wait until a section's title sits just below the header (home.md › SEC-9-3) */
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
  await openRunningHomePage(page);
  let spot = 0;

  await test.step('details-page:A1 click View more on the second card: its case’s page opens at its top', async () => {
    await openFromBox(page, WORKBENCH, SECOND_PRODUCT_CASE.boxName);
    await expectOpenedAtTop(
      page,
      detailHref(SECOND_PRODUCT_CASE.displayCase.slug),
      SECOND_PRODUCT_CASE.displayCase.title,
    );
    spot = await spotLeft(page);
    expect(spot).toBeGreaterThan(0);
  });

  await test.step('scroll to the end: More from shows the other three cases, under its heading for Mars Workbench', async () => {
    const more = moreFrom(page, WORKBENCH_GROUP.moreHeading);
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(3);
  });

  await test.step('details-page:A3 click the last case in More from: its page opens at its top', async () => {
    const {
      displayCase: {slug, title},
    } = WORKBENCH_GROUP.entries.at(-1)!;
    await moreFrom(page, WORKBENCH_GROUP.moreHeading)
      .getByRole('link')
      .last()
      .click();
    await expectOpenedAtTop(page, detailHref(slug), title);
  });

  await test.step('details-page:A2 details-page:R1 click the way back above the head: the home page opens at the spot left, though another case came between', async () => {
    await wayBack(page, 'Mars Workbench').click();
    await expectAtSpot(page, spot);
  });

  await test.step('details-page:A1 click View more on the second project’s box: its page opens, with the other three projects', async () => {
    await openFromBox(page, PROJECTS, SECOND_PROJECT.boxName);
    await expectOpenedAtTop(
      page,
      detailHref(SECOND_PROJECT.displayCase.slug),
      SECOND_PROJECT.displayCase.title,
    );
    spot = await spotLeft(page);
    await expect(
      moreFrom(page, PROJECTS_GROUP.moreHeading).getByRole('link'),
    ).toHaveCount(3);
  });

  await test.step('details-page:A2 details-page:A1 click the way back at the page’s end: the home page opens at the spot left; then View more on the second work case’s box: its page opens, with the other two cases', async () => {
    await wayBackAtEnd(page, 'Projects').click();
    await expectAtSpot(page, spot);
    await openFromBox(page, WORK, SECOND_WORK_CASE.boxName);
    await expectOpenedAtTop(
      page,
      detailHref(SECOND_WORK_CASE.displayCase.slug),
      SECOND_WORK_CASE.displayCase.title,
    );
    await expect(
      moreFrom(page, WORK_GROUP.moreHeading).getByRole('link'),
    ).toHaveCount(2);
  });

  await test.step('details-page:A4 click the brand: the home page opens at its top', async () => {
    await page.getByRole('link', {name: 'Mars, home page'}).click();
    await expect(page).toHaveURL(HOME_PATH);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    // The home page forgets the spot from the second work case's box as it opens
    await expect
      .poll(() => page.evaluate(key => sessionStorage.getItem(key), SPOT_KEY))
      .toBeNull();
  });

  await test.step('details-page:A2 open a case’s page from its address and click the way back: the home page opens at Work', async () => {
    await page.goto(detailHref(FIRST_WORK_CASE.displayCase.slug));
    await waitUntilRunning(page);
    await wayBack(page, 'Work').click();
    await expectSectionBelowHeader(page, WORK);
  });
});

test('details-page:R2 a detail page opened in another tab has no spot left: its way back leads to the section', async ({
  page,
  context,
}) => {
  await openRunningHomePage(page);
  await openFromBox(page, WORK, SECOND_WORK_CASE.boxName);
  await expectOpenedAtTop(
    page,
    detailHref(SECOND_WORK_CASE.displayCase.slug),
    SECOND_WORK_CASE.displayCase.title,
  );
  expect(await spotLeft(page)).toBeGreaterThan(0);

  const otherTab = await context.newPage();
  await otherTab.goto(detailHref(SECOND_WORK_CASE.displayCase.slug));
  await waitUntilRunning(otherTab);
  await wayBack(otherTab, 'Work').click();
  await expectSectionBelowHeader(otherTab, WORK);
});

test.describe('the theme picked, before React runs', () => {
  // The test refuses React's script files, the fireworks' worker among them,
  // so the browser logs each refusal in the console, and this test checks the
  // theme instead
  test.use({expectedConsoleErrors: [/Failed to load resource|importScripts/]});

  test('details-page:J3 details-page:J3-1 details-page:J3-2 details-page:J3-3 details-page:J3-4 details-page:J4 page-skeleton:ST-4 page-skeleton:ST-4-1 page-skeleton:ST-4-2 a theme picked on the home page stays on the pages the tab opens next, from their first paint, until a reload', async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: 'light'});
    await openRunningHomePage(page);

    await test.step('page-skeleton:A1 click the seal: the page is in ink', async () => {
      await page.getByRole('banner').getByRole('button').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
    });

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

    await test.step('details-page:A1 click View more on the second Work box: its case’s page is in ink from its first paint', async () => {
      await openFromBox(page, WORK, SECOND_WORK_CASE.boxName);
      await expect(page).toHaveURL(
        detailHref(SECOND_WORK_CASE.displayCase.slug),
      );
      expect(await themeWhenRead()).toBe('ink');
    });

    await test.step('details-page:A2 click the way back above the head: the home page is in ink', async () => {
      await wayBack(page, 'Work').click();
      await expect(page).toHaveURL(`${HOME_PATH}#${WORK.id}`);
      expect(await themeWhenRead()).toBe('ink');
    });

    await test.step('reload: the page follows the system again', async () => {
      await page.reload();
      expect(await themeWhenRead()).toBe('system');
    });
  });
});

test.describe('the home page before React runs', () => {
  // The test refuses React's script files, the fireworks' worker among them,
  // so the browser logs each refusal in the console, and this test checks the
  // spot instead
  test.use({expectedConsoleErrors: [/Failed to load resource|importScripts/]});

  test('details-page:A2 the way back opens the home page at the spot left at once, before React’s scripts run', async ({
    page,
  }) => {
    await openRunningHomePage(page);
    await openFromBox(page, PROJECTS, SECOND_PROJECT.boxName);
    await expectOpenedAtTop(
      page,
      detailHref(SECOND_PROJECT.displayCase.slug),
      SECOND_PROJECT.displayCase.title,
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
  await page.goto(detailHref(FIRST_WORK_CASE.displayCase.slug));
  await expect(page).toHaveTitle(
    `${FIRST_WORK_CASE.displayCase.title} · Mars Chu`,
  );
});
