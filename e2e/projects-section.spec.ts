// Spec: design/specs/projects-section.md
//
// The Projects section's journeys, on the home page. Everything else is held
// by the component and unit tests (`.claude/rules/common/tests.md › Which layer`).
import {type Page, expect} from '@playwright/test';
import {detailHref} from '../src/content/details';
import {SECTIONS} from '../src/content/sections';
import {
  caseOfBox,
  isPhone,
  openHomePage,
  resizeToWideDesktop,
  sectionTitle,
  test,
} from '../test/homePage';

const [, , PROJECTS] = SECTIONS;

/** The four boxes' names, in order, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'Mars Portfolio',
  'Diary to Paint',
  'Ideas Library',
  'Lets Cook',
];
const [, , IDEA_LIBRARY] = BOX_NAMES;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

const boxesOf = (page: Page) =>
  Promise.all(BOX_NAMES.map(name => box(page, name).boundingBox()));

test('projects-section:J1 projects-section:J1-1 projects-section:J1-2 projects-section:J2 looking at the projects: four boxes one to a row, with no View all, then View more', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('scroll to Projects: four boxes, one to a row, and the title line holds only the title', async () => {
    await sectionTitle(page, PROJECTS).scrollIntoViewIfNeeded();
    const boxes = await boxesOf(page);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]!.y).toBeGreaterThanOrEqual(
        boxes[i - 1]!.y + boxes[i - 1]!.height,
      );
      expect(boxes[i]!.x).toBeCloseTo(boxes[0]!.x, 0);
    }
    await expect(page.getByRole('button', {name: 'View all'})).toHaveCount(0);
  });

  await test.step('projects-section:A1 click View more on the third box: its project’s detail page opens', async () => {
    const {slug, title} = caseOfBox(IDEA_LIBRARY);
    await box(page, IDEA_LIBRARY)
      .getByRole('link', {name: 'View more'})
      .click();
    await expect(page).toHaveURL(detailHref(slug));
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: title,
      }),
    ).toBeVisible();
  });

  // The wide desktop, last: the page stays at 1440 for the checks every test ends with
  if (isPhone(page)) return;
  await page.goBack();
  await test.step('in a window 1440 px wide, the boxes sit two to a row', async () => {
    await resizeToWideDesktop(page);
    await expect
      .poll(async () => {
        const [first, second, third] = await boxesOf(page);
        return [
          Math.round(second!.y - first!.y),
          second!.x > first!.x + first!.width,
          third!.y > first!.y + first!.height,
        ];
      })
      .toEqual([0, true, true]);
  });
});
