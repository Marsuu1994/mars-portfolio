// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {detailPageOf} from '@/content/details';
import {
  boxOf,
  drawnPixels,
  header,
  isPhone,
  maxScroll,
  nextFrames,
  pageIsInk,
  resolveColour,
  scrollToInstantly,
  seal,
} from '../../../../test/component/homePage';
import {resizeWindow} from '../../../../test/component/resizeWindow';
import {resizeToDesktop} from '../../../../test/component/wideDesktop';
import {DetailPage} from './DetailPage';
import {updatedLabel} from './updatedLabel';
import {MoreDetails} from './MoreDetails';

/** One page from each section, as the spec names their slugs, with the way back and the heading over more from (HD-2-2, MORE-1) */
const PAGES = [
  {
    slug: 'spec-bound-autonomy',
    back: '← Mars Workbench',
    sectionHref: '/#workbench',
    moreHeading: 'More from Mars Workbench',
  },
  {
    slug: 'diary-to-paint',
    back: '← Projects',
    sectionHref: '/#projects',
    moreHeading: 'More projects',
  },
  {
    slug: 'email-v2',
    back: '← Work',
    sectionHref: '/#work',
    moreHeading: 'More from my work',
  },
];
const [WORKBENCH_PAGE, PROJECT_PAGE, WORK_PAGE] = PAGES;

/** Every case's slug, in the order the home page shows them (spec Context) */
const SECTION_SLUGS = [
  [
    'agentic-workflow',
    'spec-bound-autonomy',
    'mcp-planner',
    'future-directions',
  ],
  ['mars-portfolio', 'diary-to-paint', 'ideas-library', 'lets-cook'],
  ['risk-dashboard', 'email-v2', 'commerce-center'],
];
const ALL_SLUGS = SECTION_SLUGS.flat();

/** A desktop window too short for a drawing as wide as the column */
const SHORT_DESKTOP = {width: 1280, height: 520};

/** A detail page, as its route renders it */
const renderDetailPage = (slug: string) =>
  render(<DetailPage {...detailPageOf(slug)!} />);

const content = (slug: string) => detailPageOf(slug)!;

const head = () => document.querySelector('article > header') as HTMLElement;
const hero = () => document.querySelector('article > figure') as HTMLElement;
const moreFrom = (heading: string) =>
  page.getByRole('navigation', {name: heading}).element() as HTMLElement;
const moreEntries = (heading: string) =>
  Array.from(moreFrom(heading).querySelectorAll('li > a')) as HTMLElement[];
/** The drawing that shows at this width inside `element` */
const shownDrawing = (element: Element) =>
  Array.from(element.querySelectorAll('[role="img"]')).find(
    drawing => drawing.getClientRects().length > 0,
  )!;
const sizeOf = (element: Element) =>
  parseFloat(getComputedStyle(element).fontSize);

/** Each case's hero is as wide as its frame, or as tall as the cap, never taller (PG-4); at least one reaches the cap */
const expectHeroCapped = async () => {
  const cap = window.innerHeight * (isPhone() ? 0.6 : 0.7);
  let capped = 0;
  for (const slug of ALL_SLUGS) {
    const {unmount} = await renderDetailPage(slug);
    const frame = hero();
    const drawing = shownDrawing(frame);
    expect(drawing.getAttribute('aria-label')).toBe(
      content(slug).entry.displayCase.drawingLabel,
    );
    expect(getComputedStyle(frame).borderTopStyle).toBe('solid');
    const {width, height} = boxOf(drawing);
    const {paddingLeft, paddingRight} = getComputedStyle(frame);
    const inner =
      frame.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    expect(height).toBeLessThanOrEqual(cap + 1);
    if (Math.abs(height - cap) < 1) capped++;
    else expect(Math.abs(width - inner)).toBeLessThan(1);
    await unmount();
  }
  // At least one drawing is tall enough to reach the cap
  expect(capped).toBeGreaterThan(0);
};

describe('detail page', () => {
  it('details-page:HD-1 details-page:HD-2 details-page:HD-2-1 the header stays at the top while scrolling, and shows the brand, leading home, with Mars beside its red dot on desktop and only the dot on a phone', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    const brand = page.getByRole('link', {name: 'Mars, home page'}).element();
    expect(brand.getAttribute('href')).toBe('/');
    const [dot, name] = Array.from(brand.children);
    expect(getComputedStyle(dot).backgroundColor).toBe(
      resolveColour('var(--accent)'),
    );
    expect(name.textContent).toBe('Mars');
    expect(name.getClientRects().length > 0).toBe(!isPhone());
    const back = page.getByRole('link', {name: 'Projects', exact: true});
    const seal_ = seal().element();
    // Brand, way back and seal, left to right
    expect(boxOf(brand).left).toBeLessThan(boxOf(back.element()).left);
    expect(boxOf(back.element()).left).toBeLessThan(boxOf(seal_).left);
    await scrollToInstantly(maxScroll());
    expect(maxScroll()).toBeGreaterThan(200);
    expect(Math.abs(boxOf(header()).top)).toBeLessThan(1);
  });

  it('details-page:HD-2-2 details-page:MORE-1 the way back leads to the case’s section on the home page, and more from’s heading names that section', async () => {
    for (const {slug, back, sectionHref, moreHeading} of PAGES) {
      const {unmount} = await renderDetailPage(slug);
      const link = header().querySelector(`a[href="${sectionHref}"]`)!;
      expect(link.textContent).toBe(back);
      expect(link.getAttribute('href')).toBe(sectionHref);
      expect(moreFrom(moreHeading).querySelector('h2')!.textContent).toBe(
        moreHeading,
      );
      await unmount();
    }
  });

  it('details-page:HD-2-3 pressing the seal switches the whole page to the other theme', async () => {
    await renderDetailPage(WORK_PAGE.slug);
    expect(pageIsInk()).toBe(false);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(true);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(false);
  });

  it('details-page:PG-1 details-page:PG-2 details-page:PG-2-1 details-page:PG-2-2 the head, the hero and more from sit top to bottom in one column: on desktop narrower than the sheet, in its middle; on a phone with the same margin on either side', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    const parts = [head(), hero(), moreFrom(PROJECT_PAGE.moreHeading)].map(
      part => part.getBoundingClientRect(),
    );
    const [{top, bottom: headBottom, left: columnLeft, right: columnRight}] =
      parts;
    expect(top).toBeLessThan(headBottom);
    for (const [index, {left, right}] of parts.entries()) {
      // Each under the one before, on the column's two edges
      if (index > 0)
        expect(parts[index].top).toBeGreaterThanOrEqual(
          parts[index - 1].bottom,
        );
      expect(Math.abs(left - columnLeft)).toBeLessThan(1);
      expect(Math.abs(right - columnRight)).toBeLessThan(1);
    }
    const rightMargin = window.innerWidth - columnRight;
    if (isPhone()) {
      expect(Math.abs(columnLeft - rightMargin)).toBeLessThan(1);
      expect(columnLeft).toBeGreaterThan(8);
    } else {
      const {left: sheetLeft, right: sheetRight} = document
        .querySelector('main')!
        .getBoundingClientRect();
      // Narrower than the sheet, with as much room on either side
      expect(columnLeft - sheetLeft).toBeGreaterThan(50);
      expect(
        Math.abs(columnLeft - sheetLeft - (sheetRight - columnRight)),
      ).toBeLessThan(1);
    }
  });

  it('details-page:PG-3 the head shows the box name after a red dot, the title as the largest text on the page, the description, and the byline with a red avatar, Mars Chu and the day the page was last updated', async () => {
    for (const slug of ALL_SLUGS) {
      const {unmount} = await renderDetailPage(slug);
      const {
        entry: {
          boxName,
          displayCase: {title: caseTitle, description, updated},
        },
      } = content(slug);
      const [eyebrow, title, line, byline] = Array.from(head().children);
      expect(eyebrow.textContent).toBe(boxName);
      expect(getComputedStyle(eyebrow.firstElementChild!).backgroundColor).toBe(
        resolveColour('var(--accent)'),
      );
      expect(title.tagName).toBe('H1');
      expect(title.textContent).toBe(caseTitle);
      const largest = Math.max(
        ...Array.from(document.querySelectorAll('body *'))
          .filter(
            element =>
              element !== title &&
              element.childElementCount === 0 &&
              element.textContent,
          )
          .map(sizeOf),
      );
      expect(sizeOf(title)).toBeGreaterThan(largest);
      expect(line.textContent).toBe(description);
      const [avatar, author, , date] = Array.from(byline.children);
      expect(getComputedStyle(avatar).backgroundColor).toBe(
        resolveColour('var(--accent)'),
      );
      expect(author.textContent).toBe('Mars Chu');
      expect(date.textContent).toBe(updatedLabel(updated));
      expect(date.textContent).toMatch(
        /^Updated [A-Z][a-z]{2} \d{1,2}, \d{4}$/,
      );
      await unmount();
    }
  });

  it('details-page:PG-4 details-page:PG-4-1 details-page:PG-4-2 the hero is the case’s drawing, framed, as wide as the column unless that makes it taller than about seven tenths of the window on desktop, or six tenths of the screen on a phone', async () => {
    // A short desktop window, so a drawing as wide as the column is taller than the cap
    if (!isPhone()) await resizeWindow(SHORT_DESKTOP);
    try {
      await expectHeroCapped();
    } finally {
      if (!isPhone()) await resizeToDesktop();
    }
  });

  it('details-page:MORE-2 details-page:MORE-2-1 details-page:MORE-2-2 details-page:MORE-3 more from shows the section’s other cases in order, each with its drawing, box name, title and description, leading to its page: three across on desktop with their names lined up, one row each on a phone with the drawing on the left', async () => {
    for (const {slug, moreHeading} of [
      PROJECT_PAGE,
      WORK_PAGE,
      WORKBENCH_PAGE,
    ]) {
      const {unmount} = await renderDetailPage(slug);
      const {others} = content(slug);
      const entries = moreEntries(moreHeading);
      // Every other case of the section, in the section's order, as the spec lists them
      const section = SECTION_SLUGS.find(slugs => slugs.includes(slug))!;
      expect(entries.map(entry => entry.getAttribute('href'))).toEqual(
        section
          .filter(other => other !== slug)
          .map(other => `/details/${other}`),
      );
      entries.forEach((entry, index) => {
        const {
          boxName,
          displayCase: {slug: otherSlug, title, description, drawingLabel},
        } = others[index];
        expect(entry.getAttribute('href')).toBe(`/details/${otherSlug}`);
        for (const words of [boxName, title, description])
          expect(entry.textContent).toContain(words);
        expect(shownDrawing(entry).getAttribute('aria-label')).toBe(
          drawingLabel,
        );
      });
      const {left: columnLeft, width: columnWidth} = boxOf(
        moreFrom(moreHeading),
      );
      const rects = (part: number) =>
        entries.map(entry => entry.children[part].getBoundingClientRect());
      const [frames, names, words] = [rects(0), rects(1), rects(2)];
      if (isPhone()) {
        for (const [index, {right, width}] of frames.entries()) {
          // The drawing on the left, the words beside it, each row under the one before
          expect(right).toBeLessThanOrEqual(words[index].left);
          expect(width).toBeLessThan(columnWidth / 2);
          if (index > 0)
            expect(
              entries[index].getBoundingClientRect().top,
            ).toBeGreaterThanOrEqual(
              entries[index - 1].getBoundingClientRect().bottom,
            );
        }
      } else {
        const [{top: rowTop, height: frameHeight}] = frames;
        for (const [index, {width, top, height}] of frames.entries()) {
          // A third of the column, less the gaps between them
          expect(width).toBeGreaterThan(columnWidth / 3 - 30);
          expect(width).toBeLessThan(columnWidth / 3);
          expect(Math.abs(top - rowTop)).toBeLessThan(1);
          expect(Math.abs(height - frameHeight)).toBeLessThan(1);
          expect(Math.abs(names[index].top - names[0].top)).toBeLessThan(1);
        }
        expect(frames[0].left - columnLeft).toBeLessThan(1);
      }
      await unmount();
    }
  });

  it('details-page:FW-1 details-page:FW-1-1 details-page:FW-1-2 fireworks go off only beside the sheet on desktop, and never on the head, the hero, more from or the header on a phone', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    if (isPhone()) await scrollToInstantly(maxScroll());
    await expect.poll(() => drawnPixels(), {timeout: 5000}).toBeGreaterThan(0);
    const keptOff = () => [
      header(),
      head(),
      hero(),
      moreFrom(PROJECT_PAGE.moreHeading),
    ];
    for (const top of [0, maxScroll()]) {
      await scrollToInstantly(top);
      for (let frame = 0; frame < 30; frame++) {
        await nextFrames(3);
        if (isPhone()) {
          for (const part of keptOff())
            expect(await drawnPixels(boxOf(part))).toBe(0);
        } else {
          const {left, width} = boxOf(document.querySelector('main')!);
          expect(
            await drawnPixels({
              left,
              top: 0,
              width,
              height: window.innerHeight,
            }),
          ).toBe(0);
        }
      }
    }
  }, 25_000);

  it('details-page:MORE-2-1 drawings of different shapes under more from sit in frames of one height, so their box names line up on desktop', async () => {
    // A project's 4:3 drawing beside a work case's wider figure
    const mixed = [
      content('diary-to-paint').entry,
      content('risk-dashboard').entry,
      content('mcp-planner').entry,
    ];
    await render(<MoreDetails heading="More" entries={mixed} />);
    const entries = moreEntries('More');
    const frames = entries.map(entry =>
      entry.firstElementChild!.getBoundingClientRect(),
    );
    const [{height: frameHeight}] = frames;
    for (const {height} of frames)
      expect(Math.abs(height - frameHeight)).toBeLessThan(1);
    if (isPhone()) return;
    const names = entries.map(entry =>
      entry.children[1].getBoundingClientRect(),
    );
    for (const {top} of names)
      expect(Math.abs(top - names[0].top)).toBeLessThan(1);
  });
});
