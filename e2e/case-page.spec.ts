// Spec: design/specs/case-page.md
// Spec: design/specs/product-section.md
// Spec: design/specs/projects-section.md
// Spec: design/specs/work-section.md
//
// The case pages' journeys, from the home page and back. Everything else is
// held by the component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {
  ProductCaseSlug,
  SECTION_CARDS,
  SectionCardId,
  productCasePath,
} from '../src/content/productSection';
import {ProjectId} from '../src/content/projectsSection';
import {
  type Section,
  SECTIONS,
  SectionId,
  casePath,
} from '../src/content/sections';
import {WorkCaseSlug} from '../src/content/workSection';
import {openHomePage, sectionTitle, sectionTop, test} from '../test/homePage';

const [, WORKBENCH, PROJECTS, WORK] = SECTIONS;

/** The cases the journeys open, by their titles as the pages show them (J1, J3) */
const ENGINEERING_TITLE = 'Spec-Bound Autonomy';
const FUTURE_TITLE = 'Where should the app go?';
const DIARY_TITLE = 'Painting what I wrote down';
const EMAIL_TITLE = 'Email V2: from many owners to one path';
const COMMERCE_CENTER_TITLE = 'Chase Commerce Center: one shell, many parts';
const ENGINEERING_CARD = SECTION_CARDS.find(
  ({id}) => id === SectionCardId.Engineering,
)!;

const articleTitle = (page: Page) => page.getByRole('heading', {level: 1});
const moreCases = (page: Page, heading: string) =>
  page.getByRole('navigation', {name: heading, exact: true});

/** Wait until the page is at its top, with `title` as its article's title. */
const expectCasePageAtTop = async (page: Page, title: string) => {
  await expect(articleTitle(page)).toHaveText(title);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(
    page.getByRole('article').getByRole('img').first(),
  ).toBeVisible();
};

/** Click View more on a box or a card in a section, after scrolling to it */
const openFromBox = async (page: Page, section: Section, name: string) => {
  await sectionTitle(page, section).scrollIntoViewIfNeeded();
  await page
    .getByRole('region', {name, exact: true})
    .getByRole('link', {name: 'View more'})
    .click();
};

/** Click the header's way back, and wait for the section's title just below the header */
const goBackTo = async (page: Page, label: string, section: Section) => {
  await page
    .getByRole('banner')
    .getByRole('link', {name: label, exact: true})
    .click();
  await expect(page).toHaveURL(new RegExp(`/#${section.id}$`));
  // The section starts at the window's top, its title just below the header
  await expect
    .poll(async () => Math.abs(await sectionTop(page, section)))
    .toBeLessThan(2);
  const {y: headerTop, height: headerHeight} = (await page
    .getByRole('banner')
    .boundingBox())!;
  const {y: titleTop} = (await sectionTitle(page, section).boundingBox())!;
  expect(titleTop).toBeGreaterThan(headerTop + headerHeight);
  await expect(sectionTitle(page, section)).toBeInViewport();
};

test('case-page:J1 case-page:J1-1 case-page:J1-2 case-page:J1-3 case-page:J1-4 case-page:J2 reading the cases: open one from its card, on to another from the end of the page, then back to Mars Workbench', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('product-section:A8 scroll to Mars Workbench and click View more on the Engineering card: the Spec-Bound Autonomy page opens at its top, with its head and its hero', async () => {
    await openFromBox(page, WORKBENCH, ENGINEERING_CARD.name);
    await expect(page).toHaveURL(
      productCasePath(ProductCaseSlug.SpecBoundAutonomy),
    );
    await expectCasePageAtTop(page, ENGINEERING_TITLE);
  });

  await test.step('scroll to the end: More from Mars Workbench shows the other three cases', async () => {
    const more = moreCases(page, 'More from Mars Workbench');
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(3);
  });

  await test.step('case-page:A2 click Where should the app go?: its page opens at its top', async () => {
    await moreCases(page, 'More from Mars Workbench')
      .getByRole('link', {name: FUTURE_TITLE})
      .click();
    await expect(page).toHaveURL(
      productCasePath(ProductCaseSlug.FutureDirections),
    );
    await expectCasePageAtTop(page, FUTURE_TITLE);
  });

  await test.step('case-page:A1 click ← Mars Workbench: the home page opens, with Mars Workbench title just below the header', async () => {
    await goBackTo(page, 'Mars Workbench', WORKBENCH);
  });
});

test('case-page:J3 case-page:J3-1 case-page:J3-2 case-page:J3-3 case-page:J3-4 case-page:J3-5 case-page:J3-6 case-page:J4 reading the projects and the work: a project and back to Projects, then a work case, on to another, and back to Work', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('projects-section:A1 scroll to Projects and click View more on the Diary to Paint box: its page opens at its top, with its head and its hero', async () => {
    await openFromBox(page, PROJECTS, 'Diary to Paint');
    await expect(page).toHaveURL(
      casePath(SectionId.Projects, ProjectId.DiaryToPaint),
    );
    await expectCasePageAtTop(page, DIARY_TITLE);
  });

  await test.step('scroll to the end: More projects shows the other three projects', async () => {
    const more = moreCases(page, 'More projects');
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(3);
  });

  await test.step('case-page:A1 click ← Projects: the home page opens, with Projects title just below the header', async () => {
    await goBackTo(page, 'Projects', PROJECTS);
  });

  await test.step('work-section:A1 scroll to Work and click View more on the Systems box: the Email V2 page opens at its top', async () => {
    await openFromBox(page, WORK, 'Systems - Email V2 Migration');
    await expect(page).toHaveURL(casePath(SectionId.Work, WorkCaseSlug.Email));
    await expectCasePageAtTop(page, EMAIL_TITLE);
  });

  await test.step('case-page:A2 scroll to the end: More from my work shows the other two cases; click the Platform case: its page opens at its top', async () => {
    const more = moreCases(page, 'More from my work');
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(2);
    await more.getByRole('link', {name: COMMERCE_CENTER_TITLE}).click();
    await expect(page).toHaveURL(
      casePath(SectionId.Work, WorkCaseSlug.CommerceCenter),
    );
    await expectCasePageAtTop(page, COMMERCE_CENTER_TITLE);
  });

  await test.step('case-page:A1 click ← Work: the home page opens, with Work title just below the header', async () => {
    await goBackTo(page, 'Work', WORK);
  });
});
