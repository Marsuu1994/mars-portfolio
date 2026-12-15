// Spec: design/specs/work-section.md
//
// The Work section's journey, on the home page. Everything else is held by
// the component tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {SECTIONS} from '../src/content/sections';
import {
  AFTER_LABEL,
  BEFORE_LABEL,
} from '../src/components/site/drawings/constants';
import {isPhone, openHomePage, sectionTitle, test} from '../test/homePage';

const [, , , WORK] = SECTIONS;

/** The three boxes' names, top to bottom, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'App - Jarvis',
  'Systems - Email V2 Migration',
  'Platform - Chase Commerce Center',
];
const [APP, SYSTEMS] = BOX_NAMES;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

/** The App figure's drawing at this width: Before and After are words in it */
const shownAppFigure = (page: Page) =>
  box(page, APP).getByRole('img').locator('visible=true');

test('work-section:J1 work-section:J1-1 work-section:J1-2 work-section:J3 work-section:J3-1 work-section:J3-2 looking at the work: three boxes growing a level at a time, the App figure Before and After, then View more', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('scroll to Work: three boxes, each wider than the one above, on the left on desktop and centred on a phone, a level arrow or the zoom lines between each two, and the App figure Before beside or above After', async () => {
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
    const figure = shownAppFigure(page);
    await expect(figure).toHaveCount(1);
    const before = await figure
      .getByText(BEFORE_LABEL, {exact: true})
      .boundingBox();
    const after = await figure
      .getByText(AFTER_LABEL, {exact: true})
      .boundingBox();
    if (isPhone(page)) {
      expect(after!.y).toBeGreaterThan(before!.y + before!.height);
    } else {
      expect(after!.x).toBeGreaterThan(before!.x + before!.width);
      expect(after!.y).toBeCloseTo(before!.y, 0);
    }
  });

  await test.step('work-section:A1 click View more on the Systems box: the Coming soon banner shows', async () => {
    await box(page, SYSTEMS).getByRole('button', {name: 'View more'}).click();
    await expect(page.getByText('Coming soon', {exact: true})).toBeVisible();
  });
});
