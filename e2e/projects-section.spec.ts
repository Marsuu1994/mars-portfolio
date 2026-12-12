// Spec: design/specs/projects-section.md
//
// The Projects section's journeys, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTIONS} from '../src/content/sections';
import {
  isPhone,
  openV1Page,
  resizeToWideDesktop,
  sectionTitle,
  test,
} from '../test/v1Page';

const [, , PROJECTS] = SECTIONS;

/** The four boxes' names, in order, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'Mars Portfolio',
  'Diary to Paint',
  'Idea Library',
  'Lets Cook',
];
const [, DIARY_TO_PAINT, IDEA_LIBRARY] = BOX_NAMES;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

const boxesOf = (page: Page) =>
  Promise.all(BOX_NAMES.map(name => box(page, name).boundingBox()));

test('projects-section:J1 projects-section:J1-1 projects-section:J1-2 projects-section:J2 looking at the projects: four boxes one to a row, with no View all, then View more', async ({
  page,
}) => {
  await openV1Page(page);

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
    // In the site's own fonts, Diary to Paint's description shows whole
    const description = box(page, DIARY_TO_PAINT).locator('p');
    expect(
      await description.evaluate(
        element => element.scrollHeight <= element.clientHeight,
      ),
    ).toBe(true);
  });

  await test.step('projects-section:A1 click View more on the Idea Library box: the Coming soon banner shows', async () => {
    await box(page, IDEA_LIBRARY)
      .getByRole('button', {name: 'View more'})
      .click();
    await expect(page.getByText('Coming soon', {exact: true})).toBeVisible();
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
