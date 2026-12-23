// Spec: design/specs/details-page.md
// Spec: design/specs/common/page-skeleton.md
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {DETAIL_GROUPS, detailPageOf} from '@/content/details';
import {
  boxOf,
  drawnPixels,
  header,
  isPhone,
  maxScroll,
  nextFrames,
  pageIsInk,
  renderHomePage,
  resolveColour,
  scrollToInstantly,
  seal,
} from '../../../../test/component/homePage';
import {resizeWindow} from '../../../../test/component/resizeWindow';
import {resizeToDesktop} from '../../../../test/component/wideDesktop';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {ViewMore} from '@/components/ui/display-box/ViewMore';
import {RETURN_KEY, SPOT_KEY} from '@/components/ui/spot-left/constants';
import {DetailPage} from './DetailPage';
import {PageSkeleton} from '@/components/site/page-shell/PageSkeleton';
import {BACK_TO} from './constants';
import {updatedLabel} from './updatedLabel';
import {MoreDetails} from './MoreDetails';

/** The three sections' detail pages, in the order the home page shows them */
const [WORKBENCH_GROUP, PROJECTS_GROUP, WORK_GROUP] = DETAIL_GROUPS;

/** One page from each section, as the spec names their slugs, with the section the way back names and the heading over more from (BACK-2, MORE-1) */
const PAGES = [
  {
    slug: 'spec-bound-autonomy',
    back: 'Mars Workbench',
    sectionHref: '/#workbench',
    moreHeading: WORKBENCH_GROUP.moreHeading,
  },
  {
    slug: 'diary-to-paint',
    back: 'Projects',
    sectionHref: '/#projects',
    moreHeading: PROJECTS_GROUP.moreHeading,
  },
  {
    slug: 'email-v2',
    back: 'Work',
    sectionHref: '/#work',
    moreHeading: WORK_GROUP.moreHeading,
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

/** A detail page, as its route renders it, on the page skeleton */
const renderDetailPage = (slug: string) =>
  render(
    <PageSkeleton isHome={false}>
      <DetailPage {...detailPageOf(slug)!} />
    </PageSkeleton>,
  );

const content = (slug: string) => detailPageOf(slug)!;

const head = () => document.querySelector('article > header') as HTMLElement;
/** The page's two ways back, top to bottom: every link to the section outside the header */
const waysBack = (sectionHref: string) =>
  Array.from(document.querySelectorAll(`a[href="${sectionHref}"]`)).filter(
    link => !header().contains(link),
  ) as HTMLAnchorElement[];

/** Keep a click on a link from leaving the test's page, as the browser would follow it */
const stayOnPage = (event: Event) => event.preventDefault();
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
  it('details-page:HD-1 page-skeleton:HD-1 page-skeleton:HD-2-1 the header shows only the brand, leading home, and the seal, and stays at the top while scrolling; the brand has Mars beside its red dot on desktop and only the dot on a phone', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    const brand = page.getByRole('link', {name: 'Mars, home page'}).element();
    expect(brand.getAttribute('href')).toBe('/');
    const [dot, name] = Array.from(brand.children);
    expect(getComputedStyle(dot).backgroundColor).toBe(
      resolveColour('var(--accent)'),
    );
    expect(name.textContent).toBe('Mars');
    expect(name.getClientRects().length > 0).toBe(!isPhone());
    // Only the brand and the seal, left to right
    expect(header().querySelectorAll('a')).toHaveLength(1);
    expect(boxOf(brand).left).toBeLessThan(boxOf(seal().element()).left);
    await scrollToInstantly(maxScroll());
    expect(maxScroll()).toBeGreaterThan(200);
    expect(Math.abs(boxOf(header()).top)).toBeLessThan(1);
  });

  it('details-page:BACK-1 details-page:BACK-1-1 details-page:BACK-1-2 details-page:BACK-2 details-page:MORE-1 the way back shows below the header above the head, moving with the page, and again under more from; both name the case’s section, and more from’s heading names it too', async () => {
    for (const {slug, back, sectionHref, moreHeading} of PAGES) {
      const {unmount} = await renderDetailPage(slug);
      const [top, end] = waysBack(sectionHref);
      expect(waysBack(sectionHref)).toHaveLength(2);
      expect(top.textContent).toBe(`←${back}`);
      expect(end.textContent).toBe(`←${BACK_TO} ${back}`);
      // Its arrow sits apart from its words
      expect(
        parseFloat(getComputedStyle(top.firstElementChild!).marginRight),
      ).toBeGreaterThan(0);
      const rect = (element: Element) => element.getBoundingClientRect();
      expect(rect(header()).bottom).toBeLessThanOrEqual(rect(top).top);
      expect(rect(top).bottom).toBeLessThanOrEqual(rect(head()).top);
      expect(rect(moreFrom(moreHeading)).bottom).toBeLessThanOrEqual(
        rect(end).top,
      );
      // The top one scrolls away with the page
      const before = boxOf(top).top;
      await scrollToInstantly(100);
      expect(boxOf(top).top).toBeCloseTo(before - 100, 0);
      await scrollToInstantly(0);
      expect(moreFrom(moreHeading).querySelector('h2')!.textContent).toBe(
        moreHeading,
      );
      await unmount();
    }
    // Each section's pages show a heading of their own
    expect(new Set(PAGES.map(({moreHeading}) => moreHeading)).size).toBe(
      PAGES.length,
    );
  });

  describe('going back', () => {
    beforeEach(() => {
      sessionStorage.clear();
      window.addEventListener('click', stayOnPage, {capture: true});
    });
    afterEach(() => {
      window.removeEventListener('click', stayOnPage, {capture: true});
      sessionStorage.clear();
    });

    it('details-page:A2 View more keeps the spot the reader leaves; either way back then leads to the home page and asks it to open there, and with no spot left leads to the case’s section', async () => {
      const {unmount} = await render(
        <ComingSoonBanner>
          <div style={{height: '3000px', paddingTop: '1200px'}}>
            <ViewMore href="/details/risk-dashboard" />
          </div>
        </ComingSoonBanner>,
      );
      await scrollToInstantly(700);
      await userEvent.click(page.getByRole('link', {name: /View more/}));
      expect(sessionStorage.getItem(SPOT_KEY)).toBe('700');
      await unmount();
      await scrollToInstantly(0);

      for (const index of [0, 1]) {
        sessionStorage.setItem(SPOT_KEY, '700');
        sessionStorage.removeItem(RETURN_KEY);
        const detail = await renderDetailPage(WORK_PAGE.slug);
        const link = waysBack(WORK_PAGE.sectionHref)[index];
        await userEvent.click(link);
        expect(link.getAttribute('href')).toBe('/');
        expect(sessionStorage.getItem(RETURN_KEY)).not.toBeNull();
        await detail.unmount();
      }

      sessionStorage.clear();
      await renderDetailPage(WORK_PAGE.slug);
      const [top] = waysBack(WORK_PAGE.sectionHref);
      await userEvent.click(top);
      expect(top.getAttribute('href')).toBe(WORK_PAGE.sectionHref);
      expect(sessionStorage.getItem(RETURN_KEY)).toBeNull();

      // Back to the spot, then again on the same page, as the browser's Back brings it: the spot is used up
      sessionStorage.setItem(SPOT_KEY, '700');
      await userEvent.click(top);
      expect(top.getAttribute('href')).toBe('/');
      sessionStorage.clear();
      await userEvent.click(top);
      expect(top.getAttribute('href')).toBe(WORK_PAGE.sectionHref);
    });

    it('details-page:A2 a click that opens View more in a new tab leaves no spot', async () => {
      await render(
        <ComingSoonBanner>
          <div style={{height: '3000px', paddingTop: '1200px'}}>
            <ViewMore href="/details/risk-dashboard" />
          </div>
        </ComingSoonBanner>,
      );
      await scrollToInstantly(700);
      await userEvent.keyboard('{Control>}');
      await userEvent.click(page.getByRole('link', {name: /View more/}));
      await userEvent.keyboard('{/Control}');
      expect(sessionStorage.getItem(SPOT_KEY)).toBeNull();
    });

    it('details-page:R3 the home page the browser’s Back brings back as it was forgets the spot', async () => {
      await renderHomePage();
      sessionStorage.setItem(SPOT_KEY, '700');
      window.dispatchEvent(
        new PageTransitionEvent('pageshow', {persisted: true}),
      );
      expect(sessionStorage.getItem(SPOT_KEY)).toBeNull();
    });

    it('details-page:R1 going to another case under more from keeps the spot left as it is', async () => {
      sessionStorage.setItem(SPOT_KEY, '700');
      await renderDetailPage(PROJECT_PAGE.slug);
      const [other] = moreEntries(PROJECT_PAGE.moreHeading);
      await userEvent.click(other);
      expect(sessionStorage.getItem(SPOT_KEY)).toBe('700');
      expect(sessionStorage.getItem(RETURN_KEY)).toBeNull();
    });
  });

  it('page-skeleton:TH-2 pressing the seal switches the whole detail page to the other theme', async () => {
    await renderDetailPage(WORK_PAGE.slug);
    expect(pageIsInk()).toBe(false);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(true);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(false);
  });

  it('details-page:PG-1 details-page:PG-2 details-page:PG-2-1 details-page:PG-2-2 the way back, the head, the hero, more from and the way back again sit top to bottom in one column: on desktop narrower than the sheet, in its middle; on a phone with the same margin on either side', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    const parts = [head(), hero(), moreFrom(PROJECT_PAGE.moreHeading)].map(
      part => part.getBoundingClientRect(),
    );
    const [topBack, endBack] = waysBack(PROJECT_PAGE.sectionHref).map(link =>
      link.getBoundingClientRect(),
    );
    // The ways back open and close the column, on its left edge
    expect(topBack.bottom).toBeLessThanOrEqual(parts[0].top);
    expect(endBack.top).toBeGreaterThanOrEqual(parts[2].bottom);
    for (const back of [topBack, endBack])
      expect(Math.abs(back.left - parts[0].left)).toBeLessThan(1);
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

  it('details-page:PG-3 details-page:PG-3-1 the head shows the box name after a red dot, the title as the largest text on the page, the description, and the byline with a red avatar, Mars Chu and the day the page was last updated', async () => {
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

  it('details-page:FW-1 page-skeleton:FW-7-1 page-skeleton:FW-7-2 fireworks go off only beside the sheet on desktop, and on a phone never on the head, the hero, more from or the header', async () => {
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
