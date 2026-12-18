// Spec: design/specs/projects-section.md
//
// The Projects section's journeys, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {ProjectId} from '../src/content/projectsSection';
import {SECTIONS, SectionId, casePath} from '../src/content/sections';
import {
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

test('projects-section:J1 projects-section:J1-1 projects-section:J1-2 projects-section:J2 looking at the projects: four boxes one to a row, with no View all, then View more opens its page', async ({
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

  await test.step('projects-section:A1 click View more on the Ideas Library box: the Ideas Library page opens at its top', async () => {
    await box(page, IDEA_LIBRARY)
      .getByRole('link', {name: 'View more'})
      .click();
    await expect(page).toHaveURL(
      casePath(SectionId.Projects, ProjectId.IdeaLibrary),
    );
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    // Back on the home page, for the wide desktop
    await page.goBack();
    await expect(sectionTitle(page, PROJECTS)).toBeVisible();
  });

  // The wide desktop, last: the page stays at 1440 for the checks every test ends with
  if (isPhone(page)) return;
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
