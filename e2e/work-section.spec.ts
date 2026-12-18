// Spec: design/specs/work-section.md
//
// The Work section's journey, on the home page. Everything else is held by
// the component tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTIONS, SectionId, casePath} from '../src/content/sections';
import {WorkCaseSlug} from '../src/content/workSection';
import {isPhone, openHomePage, sectionTitle, test} from '../test/homePage';

const [, , , WORK] = SECTIONS;

/** The three boxes' names, top to bottom, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'App - Jarvis',
  'Systems - Email V2 Migration',
  'Platform - Chase Commerce Center',
];
const [, SYSTEMS] = BOX_NAMES;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

test('work-section:J1 work-section:J1-1 work-section:J1-2 work-section:J3 work-section:J3-1 looking at the work: three boxes growing a level at a time, then View more', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('scroll to Work: three boxes, each wider than the one above, on the left on desktop and centred on a phone, a level arrow or the zoom lines between each two', async () => {
    await sectionTitle(page, WORK).scrollIntoViewIfNeeded();
    const boxes = await Promise.all(
      BOX_NAMES.map(name => box(page, name).boundingBox()),
    );
    const middleOf = ({x, width}: {x: number; width: number}) => x + width / 2;
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]!.width).toBeGreaterThan(boxes[i - 1]!.width);
      if (isPhone(page)) {
        expect(middleOf(boxes[i]!)).toBeCloseTo(middleOf(boxes[0]!), 0);
      } else {
        expect(boxes[i]!.x).toBeCloseTo(boxes[0]!.x, 0);
      }
      // The gap between two boxes holds the level arrow on desktop, the zoom lines on a phone
      const mark = box(page, BOX_NAMES[i - 1])
        .locator('xpath=following-sibling::*')
        .locator('visible=true')
        .first();
      const markBox = await mark.boundingBox();
      expect(markBox!.y).toBeCloseTo(boxes[i - 1]!.y + boxes[i - 1]!.height, 0);
      expect(markBox!.y + markBox!.height).toBeCloseTo(boxes[i]!.y, 0);
      await expect(mark.locator('line')).toHaveCount(isPhone(page) ? 2 : 0);
    }
  });

  await test.step('work-section:A1 click View more on the Systems box: the Email V2 page opens at its top', async () => {
    await box(page, SYSTEMS).getByRole('link', {name: 'View more'}).click();
    await expect(page).toHaveURL(casePath(SectionId.Work, WorkCaseSlug.Email));
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
