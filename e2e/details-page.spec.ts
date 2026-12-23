// Spec: design/specs/details-page.md
//
// What only a real page load shows: each case's address, one no case has, the page's tab,
// and where the way back and the brand land on the home page. Everything else
// is held by the component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTION_CARDS} from '../src/content/productSection';
import {PROJECTS} from '../src/content/projectsSection';
import {SECTIONS} from '../src/content/sections';
import {WORK_STAGES} from '../src/content/workSection';
import {BACK_TO} from '../src/components/site/details-page/constants';
import {
  AUTHOR_NAME,
  HOME_LINK_LABEL,
} from '../src/components/site/page-shell/constants';
import {DETAIL_GROUPS, detailHref} from '../src/content/details';
import {HOME_PATH, sectionTitle, test} from '../test/homePage';

/** Work's detail pages, and the section the way back leads to */
const [, , WORK_GROUP] = DETAIL_GROUPS;
const WORK = SECTIONS.find(({id}) => id === WORK_GROUP.section)!;
const [FIRST_WORK_CASE] = WORK_GROUP.entries;

/** Every case a display box shows, read off the sections' content */
const BOX_CASES = [SECTION_CARDS, PROJECTS, WORK_STAGES].flatMap(boxes =>
  boxes.flatMap(({cases}) => cases),
);

/** Open a case's detail page, and wait until its title is in place */
const openDetailPage = async (page: Page, slug: string, title: string) => {
  await page.goto(detailHref(slug));
  await expect(
    page.getByRole('heading', {level: 1, name: title}),
  ).toBeVisible();
};

test('details-page:ADDR-1 each case has its page at /details/<slug>', async ({
  page,
}) => {
  for (const {slug, title} of BOX_CASES) {
    await openDetailPage(page, slug, title);
    expect(new URL(page.url()).pathname).toBe(`/details/${slug}`);
  }
});

test.describe('a missing page', () => {
  // The browser notes the 404 in the console: this test checks it instead
  test.use({expectedConsoleErrors: [/status of 404/]});

  test('details-page:ADDR-3 an address under /details/ that no case has shows the Not found page', async ({
    page,
  }) => {
    const response = await page.goto(detailHref('no-such-case'));
    expect(response!.status()).toBe(404);
    await expect(page.getByText('This page could not be found.')).toBeVisible();
  });
});

test('details-page:ADDR-4 a detail page’s tab shows the case’s title, then a dot and the author’s full name', async ({
  page,
}) => {
  const {slug, title} = FIRST_WORK_CASE.displayCase;
  await page.goto(detailHref(slug));
  await expect(page).toHaveTitle(`${title} · ${AUTHOR_NAME}`);
});

test('details-page:A1 details-page:A3 either way back opens the home page with the case’s section’s title just below the header, and the brand opens it at its top', async ({
  page,
}) => {
  const {slug, title} = FIRST_WORK_CASE.displayCase;
  const {backLabel} = WORK_GROUP;
  const wayBacks = [
    page.getByRole('banner').getByRole('link', {name: backLabel, exact: true}),
    page.getByRole('link', {name: `${BACK_TO} ${backLabel}`, exact: true}),
  ];
  for (const wayBack of wayBacks) {
    await openDetailPage(page, slug, title);
    await wayBack.click();
    await expect(page).toHaveURL(`${HOME_PATH}#${WORK.id}`);
    // The section's title just below the header (home.md › SEC-9-3)
    await expect
      .poll(async () => {
        const header = await page.getByRole('banner').boundingBox();
        const heading = await sectionTitle(page, WORK).boundingBox();
        const gap = heading!.y - (header!.y + header!.height);
        return gap > 0 && gap < 80;
      })
      .toBe(true);
  }
  await openDetailPage(page, slug, title);
  // Down the page first, so a way home that kept the scroll would show
  await page.evaluate(() =>
    window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'}),
  );
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page.getByRole('link', {name: HOME_LINK_LABEL}).click();
  await expect(page).toHaveURL(HOME_PATH);
  // Once the home page has loaded its scripts and fonts, and painted twice
  await page.waitForLoadState('load');
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let frame = 0; frame < 2; frame++)
      await new Promise(requestAnimationFrame);
  });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
