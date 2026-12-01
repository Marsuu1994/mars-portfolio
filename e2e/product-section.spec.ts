// Spec: design/specs/product-section.md
//
// The product section's journey, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
  cardLabel,
  caseLabel,
} from '../src/components/site/product-section/constants';
import {SECTIONS} from '../src/content/sections';
import {V1_PATH, isPhone, sectionTitle, test} from '../test/v1Page';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-3) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING] = CARD_NAMES;

const card = (page: Page, name: string) =>
  page.getByRole('region', {name: cardLabel(name), exact: true});
/** The position on a card's seal strip: `1 / 3` */
const position = (page: Page, name: string) =>
  card(page, name).getByText(/^\d+ \/ \d+$/);
const nextArrow = (page: Page, name: string) =>
  card(page, name).getByRole('button', {name: NEXT_CASE_LABEL});
const previousArrow = (page: Page, name: string) =>
  card(page, name).getByRole('button', {name: PREVIOUS_CASE_LABEL});
/** The drawing of one of a card's cases, counted from 1 */
const drawing = (page: Page, name: string, number: number) =>
  card(page, name).getByRole('group', {
    name: caseLabel(name, number, 3),
    exact: true,
  });

/**
 * Where a drawing's edges are in its drawing area, as shares of the area's
 * width: 0 is the area's left edge and 1 its right.
 */
const edgesInArea = (target: Locator) =>
  target.evaluate(element => {
    const area = element.parentElement!.parentElement!.getBoundingClientRect();
    const {left, right} = element.getBoundingClientRect();
    return {
      left: (left - area.left) / area.width,
      right: (right - area.left) / area.width,
    };
  });

/** How many moves the finger's swipe is made of */
const TOUCH_MOVES = 12;

/**
 * Swipes a finger to the left across `target`, far enough to reach what is
 * on its right: down at its centre, a few moves, up.
 */
const swipeLeft = async (page: Page, target: Locator) => {
  const box = await target.boundingBox();
  if (!box) throw new Error('Nothing to swipe');
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{x: startX, y: startY}],
  });
  for (let move = 1; move <= TOUCH_MOVES; move++) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        {x: startX - (box.width * 0.6 * move) / TOUCH_MOVES, y: startY},
      ],
    });
    await page.waitForTimeout(16);
  }
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await session.detach();
};

test('J1 J2 looking through the cases: to the last case and back by the peeks, on to the next by key or swipe, then View more', async ({
  page,
}) => {
  await page.goto(V1_PATH);
  await page.waitForLoadState('networkidle');

  await test.step('ST-1 scroll to Mars Workbench: every card shows its first case, 1 / 3', async () => {
    await sectionTitle(page, WORKBENCH).scrollIntoViewIfNeeded();
    for (const name of CARD_NAMES) {
      await expect(position(page, name)).toHaveText('1 / 3');
    }
  });

  await test.step('A1 click the peek on the Design card twice: it shows 3 / 3, and the second drawing peeks in on the left', async () => {
    await nextArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('2 / 3');
    await nextArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('3 / 3');
    await expect
      .poll(async () => (await edgesInArea(drawing(page, DESIGN, 3))).right)
      .toBeCloseTo(1, 2);
    const {left, right} = await edgesInArea(drawing(page, DESIGN, 2));
    expect(left).toBeLessThan(0);
    expect(right).toBeGreaterThan(0);
    expect(right).toBeLessThan(0.5);
  });

  await test.step('A1 click that peek on the left: the Design card shows 2 / 3', async () => {
    await previousArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('2 / 3');
  });

  if (isPhone(page)) {
    await test.step('A3 swipe the Engineering card drawing area to the left: it shows 2 / 3, and the Design card is still at 2 / 3', async () => {
      await swipeLeft(page, drawing(page, ENGINEERING, 1));
      await expect(position(page, ENGINEERING)).toHaveText('2 / 3');
      await expect(position(page, DESIGN)).toHaveText('2 / 3');
    });
  } else {
    await test.step('A4 focus the Engineering card drawing area and press the right arrow key: it shows 2 / 3, and the Design card is still at 2 / 3', async () => {
      await drawing(page, ENGINEERING, 1).focus();
      await page.keyboard.press('ArrowRight');
      await expect(position(page, ENGINEERING)).toHaveText('2 / 3');
      await expect(position(page, DESIGN)).toHaveText('2 / 3');
    });
  }

  await test.step('A5 click View more on the Engineering card: the Coming soon banner shows', async () => {
    await card(page, ENGINEERING)
      .getByRole('button', {name: 'View more'})
      .click();
    await expect(page.getByText('Coming soon', {exact: true})).toBeVisible();
  });
});
