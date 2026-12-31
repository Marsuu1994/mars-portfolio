// Spec: design/specs/work-section.md
//
// The Work section's journey, on the home page. Everything else is held by
// the component tests (`.claude/rules/common/tests.md › Which layer`).
import {type Locator, type Page, expect} from '@playwright/test';
import {detailHref} from '../src/content/details';
import {SECTIONS} from '../src/content/sections';
import {
  EARLIER_JOBS,
  EARLIER_LABEL,
  WORK_EMPLOYER,
  WORK_STAGES,
} from '../src/content/workSection';
import {
  caseOfBox,
  isPhone,
  openHomePage,
  sectionTitle,
  test,
} from '../test/homePage';

const [, , , WORK] = SECTIONS;
const [, SYSTEMS] = WORK_STAGES;

const box = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

const middleOf = ({x, width}: {x: number; width: number}) => x + width / 2;
const boundsOf = async (locator: Locator) => (await locator.boundingBox())!;

test('work-section:J1 work-section:J1-3 work-section:J1-2 work-section:J3 work-section:J3-2 looking at the work: the employer label, three stages growing a level at a time, the earlier jobs, then View more', async ({
  page,
}) => {
  await openHomePage(page);
  const content = await boundsOf(
    page.locator(`#${WORK.id} header`).filter({has: sectionTitle(page, WORK)}),
  );
  const contentMiddle = middleOf(content);

  await test.step('work-section:J1-3 work-section:J3-2 scroll to Work: the logos and JPMorgan Chase on top, three stages from Junior to Lead growing wider with a level arrow between each two, then Earlier with the two jobs one to a row; on a phone all of it centred', async () => {
    await sectionTitle(page, WORK).scrollIntoViewIfNeeded();
    const wepay = await boundsOf(page.getByRole('img', {name: 'WePay'}));
    const chase = await boundsOf(page.getByRole('img', {name: 'Chase'}));
    const name = await boundsOf(
      page.getByText(WORK_EMPLOYER.name, {exact: true}),
    );
    expect(chase.x).toBeGreaterThan(wepay.x);
    expect(name.x).toBeGreaterThan(chase.x);
    if (isPhone(page)) {
      expect(
        middleOf({x: wepay.x, width: name.x + name.width - wepay.x}),
      ).toBeCloseTo(contentMiddle, 0);
    }

    const stageBoxes = await Promise.all(
      WORK_STAGES.map(({name: boxName}) => boundsOf(box(page, boxName))),
    );
    const roles = await Promise.all(
      WORK_STAGES.map(({role}) =>
        boundsOf(page.getByText(role, {exact: true})),
      ),
    );
    for (let i = 1; i < stageBoxes.length; i++) {
      expect(stageBoxes[i].width).toBeGreaterThan(stageBoxes[i - 1].width);
      expect(roles[i].y).toBeGreaterThan(stageBoxes[i - 1].y);
      // The level arrow: the one thing after the upper stage, down to the next stage's head
      const arrow = box(page, WORK_STAGES[i - 1].name).locator(
        'xpath=parent::*/following-sibling::*[1]',
      );
      await expect(arrow).toBeVisible();
      const arrowBox = await boundsOf(arrow);
      const upper = stageBoxes[i - 1];
      expect(arrowBox.y).toBeCloseTo(upper.y + upper.height, 0);
      expect(middleOf(arrowBox)).toBeCloseTo(middleOf(upper), 0);
      if (isPhone(page)) {
        expect(middleOf(arrowBox)).toBeCloseTo(contentMiddle, 0);
        expect(middleOf(stageBoxes[i])).toBeCloseTo(contentMiddle, 0);
        expect(middleOf(roles[i])).toBeCloseTo(contentMiddle, 0);
      } else {
        expect(stageBoxes[i].x).toBeCloseTo(stageBoxes[0].x, 0);
      }
    }

    const label = await boundsOf(page.getByText(EARLIER_LABEL, {exact: true}));
    const last = stageBoxes[stageBoxes.length - 1];
    expect(label.y).toBeGreaterThan(last.y + last.height);
    const jobs = await Promise.all(
      EARLIER_JOBS.map(({name: jobName}) =>
        boundsOf(page.getByText(jobName, {exact: true})),
      ),
    );
    const [cerner, lexury] = jobs;
    expect(cerner.y).toBeGreaterThan(label.y);
    expect(lexury.y).toBeGreaterThan(cerner.y + cerner.height);
    if (isPhone(page)) {
      for (const job of jobs)
        expect(middleOf(job)).toBeCloseTo(contentMiddle, 0);
    } else {
      expect(lexury.x).toBeCloseTo(cerner.x, 0);
    }
  });

  await test.step('work-section:A1 click View more on the second box: its case’s detail page opens', async () => {
    const {slug, title} = caseOfBox(SYSTEMS.name);
    await box(page, SYSTEMS.name)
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
});
