// Spec: design/specs/details-page.md
// Spec: design/specs/common/page-skeleton.md
import {describe, expect, it, onTestFinished} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ROLE_WORDS} from '@/content/aboutSection';
import {ArticleBlockKind} from '@/content/article';
import {DETAIL_GROUPS, detailHref, detailPageOf} from '@/content/details';
import {Drawing} from '@/content/drawings';
import {SECTION_CARDS} from '@/content/productSection';
import {PROJECTS} from '@/content/projectsSection';
import {WORK_STAGES} from '@/content/workSection';
import {roleItems} from '../../../../test/component/aboutSection';
import {
  buildingSite,
  buildingSitePicture,
  pixelsChanged,
} from '../../../../test/component/buildingSite';
import {
  boxOf,
  comeBackToWindow,
  drawnPixels,
  fireworksPixels,
  header,
  isPhone,
  leaveWindow,
  maxScroll,
  nextFrames,
  pageIsInk,
  renderHomePage,
  resolveColour,
  scrollToInstantly,
  seal,
  transitionsOnPage,
} from '../../../../test/component/homePage';
import {SETTLE_MS} from '../../../../test/component/movingDrawing';
import {wait} from '../../../../test/component/productSection';
import {resizeWindow} from '../../../../test/component/resizeWindow';
import {resizeToDesktop} from '../../../../test/component/wideDesktop';
import {
  HOME_LINK_LABEL,
  HOME_PATH,
} from '@/components/site/page-shell/constants';
import {BRAND_NAME} from '@/components/ui/page-frame/constants';
import {ArticleBody} from './ArticleBody';
import {ArticleCode} from './ArticleCode';
import {DetailPage} from './DetailPage';
import {BACK_TO, REFERENCES_HEADING} from './constants';
import {inlineRuns} from './inlineRuns';
import {readingMinutes} from './readingMinutes';
import {updatedLabel} from './updatedLabel';
import {MoreDetails} from './MoreDetails';

/** The one drawing that moves in an article, by its own spec (`design/specs/drawings/lake-sunset-drawing.md`) */
const MOVING_DRAWING = Drawing.LakeSunset;

/** The element in the article that one part of a role's letters is set on */
const articleRolePart = (text: string) =>
  Array.from(articleBody().querySelectorAll('p span span')).find(
    ({textContent}) => textContent === text,
  )!;

/** How letters are set and coloured, whatever the size of the words around them */
const lookOf = (element: Element) => {
  const {fontFamily, fontWeight, fontStyle, color, backgroundImage} =
    getComputedStyle(element);
  return {fontFamily, fontWeight, fontStyle, color, backgroundImage};
};

/** The motions running through some letters */
const motionsOf = (letters: Element[]) =>
  letters.flatMap(element =>
    element
      .getAnimations()
      .filter(animation => animation instanceof CSSAnimation),
  );
const nameOf = ({animationName}: CSSAnimation) => animationName;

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
/** A page whose article has a drawing that moves, one with a caption, a video and About's roles */
const FIGURES_PAGE = {...PROJECT_PAGE, slug: 'mars-portfolio'};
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
/** The article, right under the head, or what stands in its place until it is written */
const articleBody = () => head().nextElementSibling as HTMLElement;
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

/** Fireworks go off beside the sheet on desktop; on a phone never on what the page keeps them off, the article or what stands in its place included (FW-1) */
const expectFireworksKeepOff = async ({
  slug,
  moreHeading,
}: typeof WRITTEN_PAGE) => {
  await renderDetailPage(slug);
  if (isPhone()) await scrollToInstantly(maxScroll());
  await expect.poll(() => drawnPixels(), {timeout: 5000}).toBeGreaterThan(0);
  const keptOff = () => [
    header(),
    head(),
    hero(),
    articleBody(),
    moreFrom(moreHeading),
  ];
  for (const top of [0, maxScroll() / 2, maxScroll()]) {
    await scrollToInstantly(top);
    for (let frame = 0; frame < 30; frame++) {
      await nextFrames(3);
      if (isPhone()) {
        for (const part of keptOff())
          expect(await drawnPixels(boxOf(part))).toBe(0);
      } else {
        const {left, width} = boxOf(sheet());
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
      {slug: FIGURES_PAGE.slug, cites: true},
      {slug: CODE_PAGE.slug, cites: false},
    ]) {
      const {body, references} = detailPageOf(slug)!.article!;
      const {unmount} = await renderDetailPage(slug);
      const shown = Array.from(articleBody().children);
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
            return [`${block.label}${block.caption ?? ''}`];
          case ArticleBlockKind.Picture:
            return [block.caption ?? ''];
          case ArticleBlockKind.Video:
            return [block.caption];
          default: {
            const unhandled: never = block;
            return unhandled;
          }
        }
      });
      // A figure is told by its caption, and a drawing by its label too: its own words aren't the article's
      const textOf = (element: Element) => {
        if (element.tagName !== 'FIGURE') return element.textContent;
        const label = element
          .querySelector('[role="img"]')
          ?.getAttribute('aria-label');
        const caption = element.querySelector('figcaption')?.textContent;
        return `${label ?? ''}${caption ?? ''}`;
      };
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

  it('details-page:FIG-1 details-page:FIG-2 details-page:FIG-4 details-page:FIG-5 details-page:VID-1 figures and videos are framed, as wide as the column, a caption centred under them', async () => {
    for (const slug of [WRITTEN_PAGE.slug, FIGURES_PAGE.slug]) {
      const {unmount} = await renderDetailPage(slug);
      const {left: columnLeft, width: columnWidth} = boxOf(head());
      const figures = Array.from(articleBody().querySelectorAll('figure'));
      const blocks = detailPageOf(slug)!.article!.body.filter(
        block =>
          block.kind === ArticleBlockKind.Drawing ||
          block.kind === ArticleBlockKind.Picture ||
          block.kind === ArticleBlockKind.Video,
      );
      expect(figures).toHaveLength(blocks.length);
      for (const [index, figure] of figures.entries()) {
        const block = blocks[index];
        const {caption: captionText} = block;
        const [frame, caption] = Array.from(figure.children);
        const {left, width} = boxOf(frame);
        expect(Math.abs(left - columnLeft)).toBeLessThan(1);
        expect(Math.abs(width - columnWidth)).toBeLessThan(1);
        expect(parseFloat(getComputedStyle(frame).borderTopWidth)).toBe(1);
        if (captionText) {
          expect(caption.textContent).toBe(captionText);
          expect(boxOf(caption).top).toBeGreaterThanOrEqual(
            frame.getBoundingClientRect().bottom,
          );
          expect(getComputedStyle(caption).textAlign).toBe('center');
        } else {
          expect(caption).toBeUndefined();
        }
        if (block.kind !== ArticleBlockKind.Drawing) continue;
        if (block.drawing !== MOVING_DRAWING)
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
      await unmount();
    }
  });

  it('details-page:FIG-2 a picture with no caption shows nothing where the caption would be', async () => {
    const pictureOf = (caption?: string) => ({
      kind: ArticleBlockKind.Picture as const,
      src: '/articles/portfolio-landscape-home.webp',
      width: 4,
      height: 3,
      label: 'A picture',
      caption,
    });
    const {container} = await render(
      <ArticleBody
        article={{
          body: [pictureOf(), pictureOf('Its caption')],
          references: [],
        }}
      />,
    );
    const [bare, captioned] = Array.from(container.querySelectorAll('figure'));
    expect(bare.children).toHaveLength(1);
    expect(bare.textContent).toBe('');
    expect(captioned.textContent).toBe('Its caption');
  });

  it('details-page:VID-2 details-page:A8 a video never starts by itself: until its Play button, in its middle, is clicked, nothing of YouTube’s is on the page; then its player takes the button’s place', async () => {
    await renderDetailPage(FIGURES_PAGE.slug);
    const play = page.getByRole('button', {name: 'Play', exact: true});
    const frame = play.element().closest('figure')!.children[0];
    frame.scrollIntoView({behavior: 'instant', block: 'center'});
    await wait(SETTLE_MS);
    expect(articleBody().querySelector('iframe')).toBeNull();
    const frameBox = boxOf(frame);
    const middleOf = ({left, width, top, height}: ReturnType<typeof boxOf>) => [
      Math.round(left + width / 2),
      Math.round(top + height / 2),
    ];
    expect(middleOf(boxOf(play.element()))).toEqual(middleOf(boxOf(frame)));

    await play.click();
    const player = articleBody().querySelector('iframe')!;
    expect(frame.contains(player)).toBe(true);
    // YouTube's own player, started, with nothing of its controls turned off
    const {host, search} = new URL(player.src);
    expect(host).toBe('www.youtube-nocookie.com');
    expect(search).toBe('?autoplay=1');
    expect(frame.querySelector('img')).toBeNull();
    expect(frame.querySelector('button')).toBeNull();
    // In the cover's place: the frame filled, nothing moved
    expect(boxOf(frame)).toEqual(frameBox);
    expect(Math.abs(boxOf(player).height - frameBox.height)).toBeLessThan(3);
  });

  it('details-page:TEXT-4 a role in the article is lettered and coloured as in About, in the line of its sentence', async () => {
    const home = await renderHomePage();
    const inAbout = roleItems().map(item => Array.from(item.children, lookOf));
    await home.unmount();
    await renderDetailPage(FIGURES_PAGE.slug);
    for (const [index, parts] of ROLE_WORDS.entries()) {
      const letters = parts.map(({text}) => articleRolePart(text));
      expect(letters.map(lookOf)).toEqual(inAbout[index]);
      // On the line of the words before it, which open its paragraph
      const range = document.createRange();
      range.selectNodeContents(letters[0].closest('p')!.firstChild!);
      const before = range.getBoundingClientRect();
      const {top, bottom} = letters[0].getBoundingClientRect();
      const middle = (top + bottom) / 2;
      expect(middle).toBeGreaterThan(before.top);
      expect(middle).toBeLessThan(before.bottom);
    }
  });

  it('details-page:TEXT-4-1 details-page:TEXT-4-2 a role that moves in About moves in the article; out of the window, or with the reader in another window or app, it stands still, and goes on from there', async () => {
    const home = await renderHomePage();
    const motionsInAbout = roleItems().map(item =>
      motionsOf(Array.from(item.children)).map(nameOf),
    );
    await home.unmount();
    await renderDetailPage(FIGURES_PAGE.slug);
    const moving: Element[] = [];
    for (const [index, parts] of ROLE_WORDS.entries()) {
      const letters = parts.map(({text}) => articleRolePart(text));
      expect(motionsOf(letters).map(nameOf)).toEqual(motionsInAbout[index]);
      if (motionsInAbout[index].length > 0) moving.push(letters[0]);
    }
    expect(moving.length).toBeGreaterThan(0);

    for (const letters of moving) {
      const expectGoing = (going: boolean) =>
        expect
          .poll(() =>
            motionsOf([letters]).every(
              ({playState}) => playState === (going ? 'running' : 'paused'),
            ),
          )
          .toBe(true);
      const times = () =>
        motionsOf([letters]).map(({currentTime}) => Number(currentTime));
      const expectStillThenGoesOn = async (back: () => Promise<void>) => {
        await expectGoing(false);
        const stoodAt = times();
        await wait(SETTLE_MS);
        expect(times()).toEqual(stoodAt);
        await back();
        await expectGoing(true);
        times().forEach((time, index) => {
          expect(time).toBeGreaterThanOrEqual(stoodAt[index]);
          expect(time).toBeLessThan(stoodAt[index] + SETTLE_MS);
        });
      };
      const intoWindow = async () => {
        letters.scrollIntoView({behavior: 'instant', block: 'center'});
        await nextFrames(3);
      };
      await intoWindow();
      await expectGoing(true);
      await scrollToInstantly(0);
      await expectStillThenGoesOn(intoWindow);
      await leaveWindow();
      await expectStillThenGoesOn(comeBackToWindow);
    }
  });

  it('details-page:TEXT-1 details-page:TEXT-3 details-page:A6 words in the article are bold, italic or an underlined link, which opens another case’s page in the same tab, or a source on another site in a new one', async () => {
    await renderDetailPage(WRITTEN_PAGE.slug);
    const bold = articleBody().querySelector('strong')!;
    expect(Number(getComputedStyle(bold).fontWeight)).toBeGreaterThan(
      Number(getComputedStyle(bold.parentElement!).fontWeight),
    );
    const italic = articleBody().querySelector('em')!;
    expect(getComputedStyle(italic).fontStyle).toBe('italic');
    const links = Array.from(articleBody().querySelectorAll('a'));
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
    const words = articleBody().querySelector('p code')!;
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
        articleBody().querySelector<HTMLOListElement>(selector)!;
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
    const table = articleBody().querySelector('table')!;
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

  it('details-page:PG-1 details-page:PG-2 details-page:PG-2-1 details-page:PG-2-2 the hero, the head, the article or the building site, more from and the way back sit top to bottom; the head, the article or the building site, and more from share one column: on desktop narrower than the sheet, in its middle; on a phone with the same margin on either side', async () => {
    const pages = [
      {detail: WRITTEN_PAGE, body: articleBody},
      {
        detail: PROJECT_PAGE,
        body: () => buildingSite().element() as HTMLElement,
      },
    ];
    for (const {detail, body} of pages) {
      const {slug, sectionHref, moreHeading} = detail;
      const {unmount} = await renderDetailPage(slug);
      const parts = [
        hero(),
        head(),
        body(),
        moreFrom(moreHeading),
        endWayBack(sectionHref),
      ].map(part => part.getBoundingClientRect());
      // Each under the one before
      for (let index = 1; index < parts.length; index++)
        expect(parts[index].top).toBeGreaterThanOrEqual(
          parts[index - 1].bottom,
        );
      const [, {left: columnLeft, right: columnRight}, middle, more, back] =
        parts;
      expect(Math.abs(middle.left - columnLeft)).toBeLessThan(1);
      expect(Math.abs(middle.right - columnRight)).toBeLessThan(1);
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
      await unmount();
    }
  });

  it('details-page:PG-6 the building site shows in the article’s place on every page whose article isn’t written, and on none whose article is', async () => {
    let written = 0;
    let unwritten = 0;
    for (const slug of ALL_SLUGS) {
      const {unmount} = await renderDetailPage(slug);
      const sites = buildingSite().elements();
      if (detailPageOf(slug)!.article) {
        written++;
        expect(sites).toHaveLength(0);
      } else {
        unwritten++;
        expect(sites).toHaveLength(1);
        // Right under the head, where the article goes
        expect(articleBody().contains(sites[0])).toBe(true);
        expect(boxOf(sites[0]).height).toBeGreaterThan(100);
      }
      await unmount();
    }
    expect(written).toBeGreaterThan(0);
    expect(unwritten).toBeGreaterThan(0);
  });

  it('page-skeleton:MO-5 pressing the seal changes the fireworks and the building site to the new theme’s colours at once, while the rest of the page fades', async () => {
    await renderDetailPage(PROJECT_PAGE.slug);
    if (isPhone()) await scrollToInstantly(maxScroll());
    await expect.poll(() => drawnPixels(), {timeout: 5000}).toBeGreaterThan(0);
    // Both stand still, so only the theme changes what they show
    await leaveWindow();
    await nextFrames(3);
    const picturesNow = async () => [
      await fireworksPixels(),
      buildingSitePicture(),
    ];
    const before = await picturesNow();
    // A click from the page itself: a real one would bring the window its focus back
    (seal().element() as HTMLElement).click();
    await nextFrames(4);
    // The page is still fading
    expect(transitionsOnPage().length).toBeGreaterThan(0);
    const atOnce = await picturesNow();
    // Nested words fade one after another, so the whole page takes about a second
    await expect
      .poll(() => transitionsOnPage().length, {timeout: 3000})
      .toBe(0);
    const after = await picturesNow();
    before.forEach((picture, index) => {
      expect(pixelsChanged(picture, atOnce[index])).toBeGreaterThan(0);
      expect(pixelsChanged(atOnce[index], after[index])).toBe(0);
    });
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
    await expectFireworksKeepOff(WRITTEN_PAGE);
  }, 25_000);

  it('details-page:FW-1 on a page whose article isn’t written, fireworks on a phone never go off on the building site either', async () => {
    await expectFireworksKeepOff(PROJECT_PAGE);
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
