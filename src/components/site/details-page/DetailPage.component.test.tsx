// Spec: design/specs/details-page.md
// Spec: design/specs/common/page-skeleton.md
import {describe, expect, it, onTestFinished} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ArticleBlockKind} from '@/content/article';
import {DETAIL_GROUPS, detailHref, detailPageOf} from '@/content/details';
import {SECTION_CARDS} from '@/content/productSection';
import {PROJECTS} from '@/content/projectsSection';
import {WORK_STAGES} from '@/content/workSection';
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
import {
  HOME_LINK_LABEL,
  HOME_PATH,
} from '@/components/site/page-shell/constants';
import {BRAND_NAME} from '@/components/ui/page-frame/constants';
import {ArticleCode} from './ArticleCode';
import {DetailPage} from './DetailPage';
import {BACK_TO, REFERENCES_HEADING} from './constants';
import {inlineRuns} from './inlineRuns';
import {readingMinutes} from './readingMinutes';
import {updatedLabel} from './updatedLabel';
import {MoreDetails} from './MoreDetails';

/** One page from each section, the second case of each: the section its way back names, and the heading over more from (BACK-2, MORE-1) */
const PAGES = DETAIL_GROUPS.map(
  ({section, backLabel, moreHeading, entries: [, {displayCase}]}) => ({
    slug: displayCase.slug,
    back: backLabel,
    sectionHref: `${HOME_PATH}#${section}`,
    moreHeading,
  }),
);
const [WORKBENCH_PAGE, PROJECT_PAGE, WORK_PAGE] = PAGES;
/** A page whose article is written, the first of its section */
const WRITTEN_PAGE = {...WORKBENCH_PAGE, slug: 'agentic-workflow'};
const {body: BODY} = detailPageOf(WRITTEN_PAGE.slug)!.article!;
/** A page whose article has code, a list of steps and a table, and cites no sources */
const CODE_PAGE = {...WORKBENCH_PAGE, slug: 'spec-bound-autonomy'};

/**
 * Every case, section by section, in the order the home page shows them, with
 * its box's name: read off the sections' content, not the detail pages' (PG-3, MORE-2)
 */
const SECTION_CASES = [SECTION_CARDS, PROJECTS, WORK_STAGES].map(boxes =>
  boxes.flatMap(({name, cases}) =>
    cases.map(displayCase => ({boxName: name, displayCase})),
  ),
);
const SECTION_SLUGS = SECTION_CASES.map(cases =>
  cases.map(({displayCase: {slug}}) => slug),
);
const ALL_SLUGS = SECTION_SLUGS.flat();
const CASES = new Map(
  SECTION_CASES.flat().map(boxCase => [boxCase.displayCase.slug, boxCase]),
);

/** A desktop window too short for a drawing as wide as the column */
const SHORT_DESKTOP = {width: 1280, height: 520};
/** A desktop window wide enough for one and a half columns to fit on the sheet */
const VERY_WIDE_DESKTOP = {width: 2000, height: 1100};
/** A desktop window so wide that a card's drawing on the home page is wider than the column */
const WIDEST_DESKTOP = {width: 2560, height: 1400};
/** The column's width on desktop, and the hero's widest, one and a half columns (PG-2, PG-4-2) */
const COLUMN = 680;
const WIDEST_HERO = COLUMN * 1.5;

/** A detail page, as its route renders it, on the page skeleton */
const renderDetailPage = (slug: string) =>
  render(<DetailPage {...detailPageOf(slug)!} />);

const head = () => document.querySelector('article > header') as HTMLElement;
const hero = () => document.querySelector('main figure') as HTMLElement;
/** The article, right under the head; none until it is written */
const articleBody = () => head().nextElementSibling as HTMLElement | null;
/** A block's text as the page shows it, without its marks */
const shownText = (text: string) =>
  inlineRuns(text)
    .map(run => run.text)
    .join('');
/** The first block of code on the page */
const codeBlock = () => document.querySelector('pre') as HTMLElement;
/** Sets the typewriter face, which the root layout loads and a component test has no build step for */
const setTypewriterFace = () => {
  const {style} = document.documentElement;
  style.setProperty('--font-geist-mono', 'monospace');
  onTestFinished(() => {
    style.removeProperty('--font-geist-mono');
  });
};
/** Whether an element's face gives every letter one width: a thin one takes as much room as a wide one */
const isTypewriterFace = (element: Element) => {
  const widthOf = (letters: string) => {
    const sample = document.createElement('span');
    sample.textContent = letters;
    element.append(sample);
    const {width} = sample.getBoundingClientRect();
    sample.remove();
    return width;
  };
  return Math.abs(widthOf('iiii') - widthOf('mmmm')) < 0.1;
};
const sheet = () => document.querySelector('main') as HTMLElement;
/** The way back in the header (BACK-1-1) */
const headerWayBack = (sectionHref: string) =>
  header().querySelector(`a[href="${sectionHref}"]`) as HTMLAnchorElement;
/** The way back at the page's end (BACK-1-2) */
const endWayBack = (sectionHref: string) =>
  sheet().querySelector(`a[href="${sectionHref}"]`) as HTMLAnchorElement;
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
/** The width inside an element's padding */
const innerWidth = (element: Element) => {
  const {paddingLeft, paddingRight} = getComputedStyle(element);
  return (
    element.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
  );
};

/** How wide each case's drawing shows in its box on the home page, at this window, by slug */
const homeDrawingWidths = async () => {
  const {unmount} = await renderHomePage();
  const widths = new Map(
    DETAIL_GROUPS.flatMap(({entries}) => entries).map(
      ({displayCase: {slug, drawingLabel}}) => {
        const drawing = Array.from(
          document.querySelectorAll(`main [role="img"]`),
        ).find(
          element =>
            element.getAttribute('aria-label') === drawingLabel &&
            element.getClientRects().length > 0,
        )!;
        return [slug, boxOf(drawing).width] as const;
      },
    ),
  );
  await unmount();
  return widths;
};

/** The hero shows the case's drawing, in a frame (PG-4) */
const expectHeroIsTheDrawing = (slug: string) => {
  expect(shownDrawing(hero()).getAttribute('aria-label')).toBe(
    CASES.get(slug)!.displayCase.drawingLabel,
  );
  expect(getComputedStyle(hero()).borderTopStyle).toBe('solid');
};

/** The rule PG-4 gives the hero frame's width, from the drawing's width on the home page */
const expectedHeroWidth = (homeWidth: number) => {
  const sheetInner = innerWidth(hero().parentElement!);
  const column = Math.min(COLUMN, sheetInner);
  const framed = homeWidth + boxOf(hero()).width - innerWidth(hero());
  return Math.min(Math.max(framed, column), WIDEST_HERO, sheetInner);
};

/**
 * Every hero's frame is as wide as PG-4 says at this window, centred on the
 * sheet; returns which of the rule's bounds the widths met
 */
const expectHeroWidths = async () => {
  const homeWidths = await homeDrawingWidths();
  const met = {column: 0, home: 0, widest: 0, sheet: 0};
  for (const slug of ALL_SLUGS) {
    const {unmount} = await renderDetailPage(slug);
    expectHeroIsTheDrawing(slug);
    const {width: frameWidth, left: frameLeft} = boxOf(hero());
    const expected = expectedHeroWidth(homeWidths.get(slug)!);
    expect(Math.abs(frameWidth - expected)).toBeLessThan(1);
    const sheetInner = innerWidth(hero().parentElement!);
    const column = Math.min(COLUMN, sheetInner);
    if (Math.abs(expected - column) < 1) met.column++;
    else if (Math.abs(expected - WIDEST_HERO) < 1) met.widest++;
    else if (Math.abs(expected - sheetInner) < 1) met.sheet++;
    else met.home++;
    // Centred on the sheet
    const {left: sheetLeft, right: sheetRight} =
      sheet().getBoundingClientRect();
    expect(
      Math.abs(frameLeft - sheetLeft - (sheetRight - frameLeft - frameWidth)),
    ).toBeLessThan(1);
    await unmount();
  }
  return met;
};

/** Each case's hero is as wide as its frame, or as tall as the cap, never taller, and centred (PG-4-3); at least one reaches the cap */
const expectHeroCapped = async () => {
  const cap = window.innerHeight * (isPhone() ? 0.6 : 0.7);
  let capped = 0;
  for (const slug of ALL_SLUGS) {
    const {unmount} = await renderDetailPage(slug);
    const frame = hero();
    const drawing = shownDrawing(frame);
    expect(drawing.getAttribute('aria-label')).toBe(
      CASES.get(slug)!.displayCase.drawingLabel,
    );
    expect(getComputedStyle(frame).borderTopStyle).toBe('solid');
    const {width, height, left} = boxOf(drawing);
    const inner = innerWidth(frame);
    expect(height).toBeLessThanOrEqual(cap + 1);
    if (Math.abs(height - cap) < 1) {
      capped++;
      // Narrowed to keep the height, and still centred in its frame
      const {left: frameLeft, width: frameWidth} = boxOf(frame);
      expect(
        Math.abs(left - frameLeft - (frameLeft + frameWidth - left - width)),
      ).toBeLessThan(1);
    } else expect(Math.abs(width - inner)).toBeLessThan(1);
    await unmount();
  }
  // At least one drawing is tall enough to reach the cap
  expect(capped).toBeGreaterThan(0);
};

describe('detail page', () => {
  it('details-page:HD-1 details-page:A3 page-skeleton:HD-1 page-skeleton:HD-2 page-skeleton:HD-2-1 page-skeleton:HD-2-2 the header shows the brand, leading home, a thin upright line, the way back and the seal, left to right, on desktop and on a phone, and stays at the top while scrolling; the brand has Mars beside its red dot on desktop and only the dot on a phone', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    const brand = page.getByRole('link', {name: HOME_LINK_LABEL}).element();
    expect(brand.getAttribute('href')).toBe(HOME_PATH);
    const [dot, name] = Array.from(brand.children);
    expect(getComputedStyle(dot).backgroundColor).toBe(
      resolveColour('var(--accent)'),
    );
    expect(name.textContent).toBe(BRAND_NAME);
    expect(name.getClientRects().length > 0).toBe(!isPhone());
    const line = brand.nextElementSibling!;
    const back = headerWayBack(PROJECT_PAGE.sectionHref);
    expect(line.nextElementSibling).toBe(back);
    // A thin upright line in the hairline's colour
    const {width: lineWidth, height: lineHeight} = boxOf(line);
    expect(lineWidth).toBeLessThanOrEqual(1);
    expect(lineHeight).toBeGreaterThan(8);
    expect(getComputedStyle(line).backgroundColor).toBe(
      resolveColour('var(--hairline)'),
    );
    // Left to right: the brand, the line, the way back, the seal
    const lefts = [brand, line, back, seal().element()].map(
      element => boxOf(element).left,
    );
    expect([...lefts].sort((first, second) => first - second)).toEqual(lefts);
    // The header's only links are the brand and the way back
    expect(header().querySelectorAll('a')).toHaveLength(2);
    await scrollToInstantly(maxScroll());
    expect(maxScroll()).toBeGreaterThan(200);
    expect(Math.abs(boxOf(header()).top)).toBeLessThan(1);
  });

  it('details-page:BACK-1 details-page:BACK-1-1 details-page:BACK-1-2 details-page:BACK-2 details-page:A1 details-page:MORE-1 the way back shows in the header, wherever the page is scrolled, and again under more from; both name the case’s section, both lead to it on the home page, and more from’s heading names it too', async () => {
    for (const {slug, back, sectionHref, moreHeading} of PAGES) {
      const {unmount} = await renderDetailPage(slug);
      const top = headerWayBack(sectionHref);
      const end = endWayBack(sectionHref);
      expect(
        document.querySelectorAll(`a[href="${sectionHref}"]`),
      ).toHaveLength(2);
      expect(top.textContent).toBe(`←${back}`);
      expect(end.textContent).toBe(`←${BACK_TO} ${back}`);
      // Its arrow sits apart from its words
      expect(
        parseFloat(getComputedStyle(top.firstElementChild!).marginRight),
      ).toBeGreaterThan(0);
      expect(
        moreFrom(moreHeading).getBoundingClientRect().bottom,
      ).toBeLessThanOrEqual(end.getBoundingClientRect().top);
      // The one in the header stays in sight wherever the page is scrolled
      for (const scroll of [0, maxScroll() / 2, maxScroll()]) {
        await scrollToInstantly(scroll);
        const {top: linkTop, bottom} = top.getBoundingClientRect();
        expect(linkTop).toBeGreaterThanOrEqual(0);
        expect(bottom).toBeLessThanOrEqual(
          header().getBoundingClientRect().bottom,
        );
      }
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

  it('details-page:ART-1 details-page:REF-1 details-page:REF-2 the article shows its blocks in order, then its references under a heading of their own, or no such heading when it cites none', async () => {
    for (const {slug, cites} of [
      {slug: WRITTEN_PAGE.slug, cites: true},
      {slug: CODE_PAGE.slug, cites: false},
    ]) {
      const {body, references} = detailPageOf(slug)!.article!;
      const {unmount} = await renderDetailPage(slug);
      const shown = Array.from(articleBody()!.children);
      const texts = body.flatMap(block => {
        switch (block.kind) {
          case ArticleBlockKind.Paragraph:
          case ArticleBlockKind.Heading:
          case ArticleBlockKind.Quote:
            return [shownText(block.text)];
          case ArticleBlockKind.List:
            return [block.items.map(shownText).join('')];
          case ArticleBlockKind.Code:
            return [block.code];
          case ArticleBlockKind.Table:
            return [[block.columns, ...block.rows].flat().join('')];
          case ArticleBlockKind.Drawing:
            return [block.label];
          case ArticleBlockKind.Picture:
            return [block.caption];
          default: {
            const unhandled: never = block;
            return unhandled;
          }
        }
      });
      // A drawing is told by its label: its own words aren't the article's
      const textOf = (element: Element) =>
        element.querySelector('svg')?.getAttribute('aria-label') ??
        element.textContent;
      expect(shown.map(textOf)).toEqual([
        ...texts,
        ...(cites ? [REFERENCES_HEADING, ...references.map(shownText)] : []),
      ]);
      // One under the other
      for (let index = 1; index < shown.length; index++)
        expect(boxOf(shown[index]).top).toBeGreaterThanOrEqual(
          shown[index - 1].getBoundingClientRect().bottom,
        );
      await unmount();
    }
  });

  it('details-page:FIG-1 details-page:FIG-2 details-page:FIG-3 details-page:FIG-4 details-page:FIG-5 every figure is framed and as wide as the column; a picture has its caption centred under it, a drawing has none, is still and ignores a click', async () => {
    await renderDetailPage(WRITTEN_PAGE.slug);
    const {left: columnLeft, width: columnWidth} = boxOf(head());
    const figures = Array.from(articleBody()!.querySelectorAll('figure'));
    expect(figures).toHaveLength(
      BODY.filter(({kind}) =>
        [ArticleBlockKind.Drawing, ArticleBlockKind.Picture].includes(kind),
      ).length,
    );
    for (const figure of figures) {
      const [frame, caption] = Array.from(figure.children);
      const {left, width} = boxOf(frame);
      expect(Math.abs(left - columnLeft)).toBeLessThan(1);
      expect(Math.abs(width - columnWidth)).toBeLessThan(1);
      expect(parseFloat(getComputedStyle(frame).borderTopWidth)).toBe(1);
      if (frame.querySelector('img')) {
        expect(boxOf(caption).top).toBeGreaterThanOrEqual(
          frame.getBoundingClientRect().bottom,
        );
        expect(getComputedStyle(caption).textAlign).toBe('center');
      } else {
        expect(caption).toBeUndefined();
        expect(figure.getAnimations({subtree: true})).toHaveLength(0);
        figure.scrollIntoView({behavior: 'instant', block: 'center'});
        const before = [window.location.href, window.scrollY, figure.outerHTML];
        await userEvent.click(frame);
        await nextFrames(2);
        expect([
          window.location.href,
          window.scrollY,
          figure.outerHTML,
        ]).toEqual(before);
      }
    }
  });

  it('details-page:TEXT-1 details-page:TEXT-3 details-page:A6 words in the article are bold, italic or an underlined link, which opens another case’s page in the same tab, or a source on another site in a new one', async () => {
    await renderDetailPage(WRITTEN_PAGE.slug);
    const bold = articleBody()!.querySelector('strong')!;
    expect(Number(getComputedStyle(bold).fontWeight)).toBeGreaterThan(
      Number(getComputedStyle(bold.parentElement!).fontWeight),
    );
    const italic = articleBody()!.querySelector('em')!;
    expect(getComputedStyle(italic).fontStyle).toBe('italic');
    const links = Array.from(articleBody()!.querySelectorAll('a'));
    // Both kinds are in this article
    expect(new Set(links.map(link => link.target))).toEqual(
      new Set(['', '_blank']),
    );
    for (const link of links) {
      expect(getComputedStyle(link).textDecorationLine).toBe('underline');
      const href = link.getAttribute('href')!;
      if (href.startsWith('/')) {
        // The case it leads to has its page
        expect(ALL_SLUGS.map(detailHref)).toContain(href);
        expect(link.target).toBe('');
      } else {
        expect(link.target).toBe('_blank');
        expect(link.relList.contains('noopener')).toBe(true);
      }
    }
  });

  it('details-page:TEXT-1 details-page:TEXT-2 words of code in the article are in a typewriter face, every letter as wide as the next', async () => {
    setTypewriterFace();
    await renderDetailPage(CODE_PAGE.slug);
    const words = articleBody()!.querySelector('p code')!;
    expect(isTypewriterFace(words)).toBe(true);
    // The words around them aren't
    expect(isTypewriterFace(words.parentElement!)).toBe(false);
  });

  it('details-page:LIST-1 details-page:LIST-1-1 details-page:LIST-1-2 a list’s items sit one under the other, each after its number, counting from 1, in a list of steps, or after a dot in any other', async () => {
    for (const {slug, selector, mark} of [
      {slug: CODE_PAGE.slug, selector: 'ol', mark: 'decimal'},
      {slug: WRITTEN_PAGE.slug, selector: 'ul', mark: 'disc'},
    ]) {
      const {unmount} = await renderDetailPage(slug);
      const listShown =
        articleBody()!.querySelector<HTMLOListElement>(selector)!;
      const items = Array.from(listShown.children);
      expect(items.length).toBeGreaterThan(1);
      items.forEach((item, index) => {
        const {display, listStyleType} = getComputedStyle(item);
        expect([display, listStyleType]).toEqual(['list-item', mark]);
        if (index > 0)
          expect(boxOf(item).top).toBeGreaterThanOrEqual(
            items[index - 1].getBoundingClientRect().bottom,
          );
      });
      if (selector === 'ol') expect(listShown.start).toBe(1);
      await unmount();
    }
  });

  it('details-page:CODE-1 details-page:CODE-2 details-page:CODE-3 a block of code is framed, as wide as the column and in a typewriter face, and none of its lines wraps', async () => {
    setTypewriterFace();
    await renderDetailPage(CODE_PAGE.slug);
    const {left: columnLeft, width: columnWidth} = boxOf(head());
    const block = codeBlock();
    const {left, width} = boxOf(block);
    expect(Math.abs(left - columnLeft)).toBeLessThan(1);
    expect(Math.abs(width - columnWidth)).toBeLessThan(1);
    const {borderTopWidth, paddingTop, paddingBottom, lineHeight} =
      getComputedStyle(block);
    expect(parseFloat(borderTopWidth)).toBe(1);
    expect(isTypewriterFace(block.querySelector('code')!)).toBe(true);
    // As tall as the lines it is written in, so none has wrapped
    const linesShown =
      (block.clientHeight -
        parseFloat(paddingTop) -
        parseFloat(paddingBottom)) /
      parseFloat(lineHeight);
    expect(Math.round(linesShown)).toBe(block.textContent.split('\n').length);
  });

  it('details-page:CODE-3 details-page:A7 the part of a line of code too long for its frame is hidden, and scrolling the code sideways moves it inside its frame while the page stays where it is', async () => {
    const longLine = 'word '.repeat(80).trim();
    await render(<ArticleCode code={longLine} highlight="none" />);
    const block = codeBlock();
    const line = block.querySelector('code')!;
    expect(boxOf(block).width).toBeLessThanOrEqual(window.innerWidth);
    expect(boxOf(line).width).toBeGreaterThan(window.innerWidth);
    const {left: lineBefore} = boxOf(line);
    const {left, top} = boxOf(block);
    await userEvent.wheel(block, {delta: {x: 120, y: 0}});
    await expect.poll(() => boxOf(line).left).toBeLessThan(lineBefore);
    expect(boxOf(block).left).toBe(left);
    expect(boxOf(block).top).toBe(top);
    expect(window.scrollX).toBe(0);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  });

  it('details-page:TBL-1 details-page:TBL-2 details-page:TBL-3 details-page:TBL-4 a table is as wide as the column, its columns side by side under a bolder first row, and long text wraps', async () => {
    await renderDetailPage(CODE_PAGE.slug);
    const {left: columnLeft, width: columnWidth} = boxOf(head());
    const table = articleBody()!.querySelector('table')!;
    const {left, width} = boxOf(table);
    expect(Math.abs(left - columnLeft)).toBeLessThan(1);
    expect(Math.abs(width - columnWidth)).toBeLessThan(1);
    const [names, ...rows] = Array.from(table.rows, row =>
      Array.from(row.cells),
    );
    const weightOf = (cell: Element) =>
      Number(getComputedStyle(cell).fontWeight);
    const lightestName = Math.min(...names.map(weightOf));
    for (const row of rows) {
      expect(row).toHaveLength(names.length);
      row.forEach((cell, index) => {
        expect(weightOf(cell)).toBeLessThan(lightestName);
        // In line with its column's name, beside the cell before it
        expect(
          Math.abs(boxOf(cell).left - boxOf(names[index]).left),
        ).toBeLessThan(1);
        if (index > 0) {
          expect(boxOf(cell).top).toBe(boxOf(row[index - 1]).top);
          expect(boxOf(cell).left).toBeGreaterThan(boxOf(row[index - 1]).left);
        }
        expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
      });
    }
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  });

  it('page-skeleton:TH-2 pressing the seal switches the whole detail page to the other theme', async () => {
    await renderDetailPage(WORK_PAGE.slug);
    expect(pageIsInk()).toBe(false);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(true);
    await userEvent.click(seal());
    await expect.poll(pageIsInk).toBe(false);
  });

  it('details-page:PG-1 details-page:PG-2 details-page:PG-2-1 details-page:PG-2-2 the hero, the head, the article once it is written, more from and the way back sit top to bottom; the head, the article and more from share one column: on desktop narrower than the sheet, in its middle; on a phone with the same margin on either side', async () => {
    const {unmount} = await renderDetailPage(PROJECT_PAGE.slug);
    // Its article isn't written yet
    expect(articleBody()).toBeNull();
    await unmount();
    await renderDetailPage(WRITTEN_PAGE.slug);
    const end = endWayBack(WRITTEN_PAGE.sectionHref);
    const parts = [
      hero(),
      head(),
      articleBody()!,
      moreFrom(WRITTEN_PAGE.moreHeading),
      end,
    ].map(part => part.getBoundingClientRect());
    // Each under the one before
    for (let index = 1; index < parts.length; index++)
      expect(parts[index].top).toBeGreaterThanOrEqual(parts[index - 1].bottom);
    const [, {left: columnLeft, right: columnRight}, article, more, back] =
      parts;
    expect(Math.abs(article.left - columnLeft)).toBeLessThan(1);
    expect(Math.abs(article.right - columnRight)).toBeLessThan(1);
    expect(Math.abs(more.left - columnLeft)).toBeLessThan(1);
    expect(Math.abs(more.right - columnRight)).toBeLessThan(1);
    expect(Math.abs(back.left - columnLeft)).toBeLessThan(1);
    const rightMargin = window.innerWidth - columnRight;
    if (isPhone()) {
      expect(Math.abs(columnLeft - rightMargin)).toBeLessThan(1);
      expect(columnLeft).toBeGreaterThan(8);
    } else {
      const {left: sheetLeft, right: sheetRight} =
        sheet().getBoundingClientRect();
      // Narrower than the sheet, with as much room on either side
      expect(columnLeft - sheetLeft).toBeGreaterThan(50);
      expect(
        Math.abs(columnLeft - sheetLeft - (sheetRight - columnRight)),
      ).toBeLessThan(1);
    }
  });

  it('details-page:PG-3 details-page:PG-3-1 details-page:PG-3-2 the head shows the box name after a red dot, the title as the largest text on the page, the description, and the info line between two thin lines with the day the page was last updated, after how long its article takes to read once it is written, and no author', async () => {
    for (const slug of ALL_SLUGS) {
      const {unmount} = await renderDetailPage(slug);
      const {
        boxName,
        displayCase: {title: caseTitle, description, updated},
      } = CASES.get(slug)!;
      const [eyebrow, title, line, infoLine] = Array.from(head().children);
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
      const {borderTopWidth, borderBottomWidth} = getComputedStyle(infoLine);
      expect(parseFloat(borderTopWidth)).toBeGreaterThan(0);
      expect(parseFloat(borderBottomWidth)).toBeGreaterThan(0);
      const day = updatedLabel(updated);
      expect(day).toMatch(/^Updated [A-Z][a-z]{2} \d{1,2}, \d{4}$/);
      // The time and the day, or the day alone: no author, no avatar
      const {article} = detailPageOf(slug)!;
      expect(infoLine.textContent).toBe(
        article ? `${readingMinutes(article.body)} min read·${day}` : day,
      );
      await unmount();
    }
  });

  it('details-page:PG-4 details-page:PG-4-1 details-page:PG-4-2 details-page:PG-4-4 the hero is the case’s drawing, framed and centred on the sheet, as wide as on the home page, but never narrower than the column, never wider than one and a half columns or the sheet’s margins; on a phone, as wide as the column and in line with it', async () => {
    if (isPhone()) {
      for (const slug of ALL_SLUGS) {
        const {unmount} = await renderDetailPage(slug);
        expectHeroIsTheDrawing(slug);
        // As wide as the column, and in line with it
        const {width: heroWidth, left: heroLeft} = boxOf(hero());
        const {width: headWidth, left: headLeft} = boxOf(head());
        expect(Math.abs(heroWidth - headWidth)).toBeLessThan(1);
        expect(Math.abs(heroLeft - headLeft)).toBeLessThan(1);
        await unmount();
      }
      return;
    }
    const met = {column: 0, home: 0, widest: 0, sheet: 0};
    const add = (more: typeof met) => {
      for (const key of Object.keys(met) as (keyof typeof met)[])
        met[key] += more[key];
    };
    try {
      // 1280: every drawing is wider than the sheet's margins allow
      add(await expectHeroWidths());
      // 1440: cards narrower than the column; Work's drawings between the column and the margins
      await resizeWindow({width: 1440, height: 900});
      add(await expectHeroWidths());
      // 2000: Platform's drawing wider than one and a half columns
      await resizeWindow(VERY_WIDE_DESKTOP);
      add(await expectHeroWidths());
      // 2560: cards wider than the column
      await resizeWindow(WIDEST_DESKTOP);
      add(await expectHeroWidths());
    } finally {
      await resizeToDesktop();
    }
    // Every bound of the rule is met by some case
    for (const count of Object.values(met)) expect(count).toBeGreaterThan(0);
  }, 60_000);

  it('details-page:PG-4-3 the hero is never taller than about seven tenths of the window on desktop, or six tenths of the screen on a phone; a drawing that reaches it narrows and stays centred', async () => {
    // A short desktop window, so a drawing as wide as its frame is taller than the cap
    if (!isPhone()) await resizeWindow(SHORT_DESKTOP);
    try {
      await expectHeroCapped();
    } finally {
      if (!isPhone()) await resizeToDesktop();
    }
  });

  it('details-page:MORE-2 details-page:MORE-2-1 details-page:MORE-2-2 details-page:MORE-3 details-page:A2 more from shows the section’s other cases in order, each with its drawing, box name, title and description, leading to its page: three across on desktop with their names lined up, one row each on a phone with the drawing on the left', async () => {
    for (const {slug, moreHeading} of PAGES) {
      const {unmount} = await renderDetailPage(slug);
      const entries = moreEntries(moreHeading);
      // Every other case of the section, in the section's order
      const others = SECTION_CASES.find(cases =>
        cases.some(({displayCase}) => displayCase.slug === slug),
      )!.filter(({displayCase}) => displayCase.slug !== slug);
      expect(entries).toHaveLength(others.length);
      entries.forEach((entry, index) => {
        const {
          boxName,
          displayCase: {slug: otherSlug, title, description, drawingLabel},
        } = others[index];
        expect(entry.getAttribute('href')).toBe(detailHref(otherSlug));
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

  it('details-page:FW-1 page-skeleton:FW-7-1 page-skeleton:FW-7-2 fireworks go off only beside the sheet on desktop, and on a phone never on the hero, the head, the article, more from or the header', async () => {
    await renderDetailPage(WRITTEN_PAGE.slug);
    if (isPhone()) await scrollToInstantly(maxScroll());
    await expect.poll(() => drawnPixels(), {timeout: 5000}).toBeGreaterThan(0);
    const keptOff = () => [
      header(),
      head(),
      hero(),
      articleBody()!,
      moreFrom(WRITTEN_PAGE.moreHeading),
    ];
    for (const top of [0, maxScroll() / 2, maxScroll()]) {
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
      CASES.get('diary-to-paint')!,
      CASES.get('risk-dashboard')!,
      CASES.get('mcp-planner')!,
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
