// Spec: design/specs/product-case-page.md
// Spec: design/specs/product-section.md
//
// The case pages' journeys, from the home page and back. Everything else is
// held by the component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {
  BACK_TO_SECTION_LABEL,
  MORE_CASES_HEADING,
} from '../src/components/site/case-page/constants';
import {
  ProductCaseSlug,
  SECTION_CARDS,
  SectionCardId,
  productCasePath,
} from '../src/content/productSection';
import {SECTIONS} from '../src/content/sections';
import {openHomePage, sectionTitle, sectionTop, test} from '../test/homePage';

const [, WORKBENCH] = SECTIONS;

/** The cases the journey opens, by their titles as the spec writes them (J1) */
const ENGINEERING_TITLE = 'Spec-Bound Autonomy';
const FUTURE_TITLE = 'Where should the app go?';
const ENGINEERING_CARD = SECTION_CARDS.find(
  ({id}) => id === SectionCardId.Engineering,
)!;

const articleTitle = (page: Page) => page.getByRole('heading', {level: 1});
const moreCases = (page: Page) =>
  page.getByRole('navigation', {name: MORE_CASES_HEADING});

/** Wait until the page is at its top, with `title` as its article's title. */
const expectCasePageAtTop = async (page: Page, title: string) => {
  await expect(articleTitle(page)).toHaveText(title);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(
    page.getByRole('article').getByRole('img').first(),
  ).toBeVisible();
};

test('product-case-page:J1 product-case-page:J1-1 product-case-page:J1-2 product-case-page:J1-3 product-case-page:J1-4 product-case-page:J2 reading the cases: open one from its card, on to another from the end of the page, then back to Mars Workbench', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('product-section:A8 scroll to Mars Workbench and click View more on the Engineering card: the Spec-Bound Autonomy page opens at its top, with its head and its hero', async () => {
    await sectionTitle(page, WORKBENCH).scrollIntoViewIfNeeded();
    await page
      .getByRole('region', {name: ENGINEERING_CARD.name, exact: true})
      .getByRole('link', {name: 'View more'})
      .click();
    await expect(page).toHaveURL(
      productCasePath(ProductCaseSlug.SpecBoundAutonomy),
    );
    await expectCasePageAtTop(page, ENGINEERING_TITLE);
  });

  await test.step('scroll to the end: More from Mars Workbench shows the other three cases', async () => {
    await moreCases(page).scrollIntoViewIfNeeded();
    await expect(moreCases(page).getByRole('link')).toHaveCount(3);
  });

  await test.step('product-case-page:A2 click Where should the app go?: its page opens at its top', async () => {
    await moreCases(page).getByRole('link', {name: FUTURE_TITLE}).click();
    await expect(page).toHaveURL(
      productCasePath(ProductCaseSlug.FutureDirections),
    );
    await expectCasePageAtTop(page, FUTURE_TITLE);
  });

  await test.step('product-case-page:A1 click ← Mars Workbench: the home page opens, with Mars Workbench title just below the header', async () => {
    await page
      .getByRole('banner')
      .getByRole('link', {name: BACK_TO_SECTION_LABEL})
      .click();
    await expect(page).toHaveURL(/\/#workbench$/);
    // The section starts at the window's top, its title just below the header
    await expect
      .poll(async () => Math.abs(await sectionTop(page, WORKBENCH)))
      .toBeLessThan(2);
    const {y: headerTop, height: headerHeight} = (await page
      .getByRole('banner')
      .boundingBox())!;
    const {y: titleTop} = (await sectionTitle(page, WORKBENCH).boundingBox())!;
    expect(titleTop).toBeGreaterThan(headerTop + headerHeight);
    await expect(sectionTitle(page, WORKBENCH)).toBeInViewport();
  });
});
