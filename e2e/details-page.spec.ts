// Spec: design/specs/details-page.md
//
// The detail pages' journeys, plus what only a real page load shows: an
// address no case has, and the page's tab. Everything else is held by the
// component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTIONS, type Section} from '../src/content/sections';
import {HOME_PATH, openHomePage, sectionTitle, test} from '../test/homePage';

const [, WORKBENCH, PROJECTS, WORK] = SECTIONS;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

/** The header's way back, by its words without the arrow (HD-2-2) */
const wayBack = (page: Page, label: string) =>
  page.getByRole('banner').getByRole('link', {name: label, exact: true});

/** More from, by its heading (MORE-1) */
const moreFrom = (page: Page, heading: string) =>
  page.getByRole('navigation', {name: heading});

/** Wait until a page's title is in place, at the top of the window */
const expectOpenedAtTop = async (page: Page, path: string, title: string) => {
  await expect(page).toHaveURL(path);
  await expect(
    page.getByRole('heading', {level: 1, name: title}),
  ).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
};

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

test('details-page:J1 details-page:J1-1 details-page:J1-2 details-page:J1-3 details-page:J1-4 details-page:J1-5 details-page:J1-6 details-page:J1-7 details-page:J2 reading the cases: from a box to its page, across its section, and back', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('details-page:A1 click View more on the Engineering card: its page opens at its top', async () => {
    await openFromBox(page, WORKBENCH, 'Engineering');
    await expectOpenedAtTop(
      page,
      '/details/spec-bound-autonomy',
      'Spec-Bound Autonomy',
    );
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

  await test.step('details-page:A2 click ← Mars Workbench: the home page opens at Mars Workbench', async () => {
    await wayBack(page, 'Mars Workbench').click();
    await expectSectionBelowHeader(page, WORKBENCH);
  });

  await test.step('details-page:A1 click View more on the Diary to Paint box: its page opens, with the other three projects', async () => {
    await openFromBox(page, PROJECTS, 'Diary to Paint');
    await expectOpenedAtTop(
      page,
      '/details/diary-to-paint',
      'Painting what I wrote down',
    );
    await expect(moreFrom(page, 'More projects').getByRole('link')).toHaveCount(
      3,
    );
  });

  await test.step('details-page:A2 details-page:A1 click ← Projects, then View more on the Systems box: its page opens, with the other two cases', async () => {
    await wayBack(page, 'Projects').click();
    await expectSectionBelowHeader(page, PROJECTS);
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
