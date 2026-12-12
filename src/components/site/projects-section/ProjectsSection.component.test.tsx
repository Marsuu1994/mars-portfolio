// Spec: design/specs/projects-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {PROJECTS, PROJECTS_TAGLINE} from '@/content/projectsSection';
import {SECTIONS} from '@/content/sections';
import {
  expectOneToARow,
  expectTwoToARow,
  isPhone,
  motionsOn,
  nextFrames,
  renderHomePage,
  resolveColour,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  bannerBox,
  banners,
  boxDescription,
  boxParts,
  boxTitle,
  displayBox,
  pressViewMore,
  viewMore,
} from '../../../../test/component/displayBox';
import {
  mostMotionsDuring,
  wait,
} from '../../../../test/component/productSection';
import {
  resizeToDesktop,
  resizeToWideDesktop,
} from '../../../../test/component/wideDesktop';
import {
  DIARY_DATE,
  KEYWORDS,
  TRANSLATIONS,
  arrowPaths,
  contrastOf,
  diaryDrawing,
  diaryPage,
  diaryPicture,
  drawingScale,
  drawnText,
  drawnWords,
  isInside,
  marginLine,
  onPage,
  painting,
  paintingFileSize,
  pointsRight,
  rods,
  scribbles,
  shapesOf,
  textStart,
  unionOf,
} from '../../../../test/component/diaryPicture';
import {ProjectsSection} from './ProjectsSection';

const [, , PROJECTS_SECTION] = SECTIONS;

/** The four boxes' names, in order, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'Mars Portfolio',
  'Diary to Paint',
  'Idea Library',
  'Lets Cook',
];
const [PORTFOLIO, DIARY] = BOX_NAMES;

/** View all's words, as the spec writes them (ALL-1) */
const VIEW_ALL = 'View all →';

/** The theme's colours a picture may be drawn in (SEC-7) */
const THEME_COLOURS = [
  '--hairline',
  '--ink',
  '--ink-soft',
  '--ink-muted',
  '--ink-faint',
  '--card',
  '--wash',
  '--accent',
  '--indigo',
  '--umber',
];

const boxOf = (element: Element) => element.getBoundingClientRect();
const boxElement = (name: string) => displayBox(name).element() as HTMLElement;
const pictureOf = (name: string) => boxParts(name)[1];

/** The section's boxes, in the order the page has them */
const regionsIn = (section: Element) =>
  Array.from(section.querySelectorAll('[role="region"]'));

/** The tagline: the line under the title (the Work section's placeholder reads the same) */
const taglineIn = (section: Element) =>
  Array.from(section.querySelectorAll('header p')).find(
    line => line.textContent === PROJECTS_TAGLINE,
  )!;

/** View all, wherever it is on the page */
const viewAll = () =>
  page.getByRole('button', {name: 'View all'}).elements() as HTMLElement[];

/** The colours a picture's shapes are filled and stroked with */
const paintOf = (picture: Element) =>
  Array.from(
    picture.querySelectorAll('rect, circle, ellipse, path, line, text'),
  )
    .flatMap(shape => {
      const {fill, stroke} = getComputedStyle(shape);
      return [fill, stroke];
    })
    .filter(colour => colour !== 'none' && !colour.startsWith('url'));

/** What a painting left as it is looks like: no filter, fully opaque, blended normally */
const UNTOUCHED = {filter: 'none', opacity: '1', mixBlendMode: 'normal'};

/**
 * How the painting shows: its image, its place, and how it and everything
 * around it, up to the picture, is filtered, faded or blended
 */
const paintingLook = () => {
  const image = painting();
  const picture = diaryPicture();
  const chain: Element[] = [];
  for (
    let element: Element | null = image;
    element && element !== picture.parentElement;
    element = element.parentElement
  ) {
    chain.push(element);
  }
  const {left, top, width, height} = boxOf(image);
  return {
    href: image.getAttribute('href'),
    box: [left, top, width, height].map(Math.round),
    looks: chain.map(element => {
      const {filter, opacity, mixBlendMode} = getComputedStyle(element);
      return {filter, opacity, mixBlendMode};
    }),
  };
};

/** The shapes drawn after the painting that fill any of it: none leaves it as it is */
const shapesOverPainting = () => {
  const image = painting();
  const paintingBox = boxOf(image);
  const shapes = shapesOf(diaryDrawing());
  return shapes
    .slice(shapes.indexOf(image) + 1)
    .filter(shape => {
      const {left, right, top, bottom} = boxOf(shape);
      const overlaps =
        left < paintingBox.right - 1 &&
        right > paintingBox.left + 1 &&
        top < paintingBox.bottom - 1 &&
        bottom > paintingBox.top + 1;
      return overlaps && getComputedStyle(shape).fill !== 'none';
    })
    .map(shape => shape.outerHTML);
};

/**
 * Lengthens a box's title past one line, so the box is taller than it would
 * be with the placeholder.
 */
const lengthenTitle = (name: string) => {
  boxTitle(name).element().textContent = 'A much longer title. '.repeat(12);
};

/** Five projects: one more than the section shows */
const FIVE_PROJECTS = [...PROJECTS, {...PROJECTS[0], name: 'A fifth project'}];

describe('projects section', () => {
  describe('on the home page', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('projects-section:SEC-1 the section shows its title line, the tagline and the projects boxes, from top to bottom', () => {
      const parts = [
        sectionTitle(PROJECTS_SECTION).element(),
        taglineIn(sectionOf(PROJECTS_SECTION)),
        ...BOX_NAMES.map(boxElement),
      ];
      const section = sectionOf(PROJECTS_SECTION);
      for (const part of parts) expect(section.contains(part)).toBe(true);
      const [title, tagline, firstBox] = parts.map(boxOf);
      expect(tagline.top).toBeGreaterThanOrEqual(title.bottom);
      expect(firstBox.top).toBeGreaterThanOrEqual(tagline.bottom);
    });

    it('projects-section:SEC-2 projects-section:SEC-2-1 projects-section:SEC-2-2 projects-section:SEC-2-3 projects-section:SEC-2-4 the four boxes are Mars Portfolio, Diary to Paint, Idea Library and Lets Cook, in that order, each name on its seal strip, with nothing at the strip right end', () => {
      expect(regionsIn(sectionOf(PROJECTS_SECTION))).toEqual(
        BOX_NAMES.map(boxElement),
      );
      for (const name of BOX_NAMES) {
        const [strip] = boxParts(name);
        const [, nameLabel, ...rest] = Array.from(strip.children);
        expect(nameLabel.textContent).toBe(name);
        expect(rest).toEqual([]);
        expect(strip.textContent).toBe(name);
      }
    });

    it('projects-section:SEC-3 projects-section:SEC-3-1 projects-section:SEC-3-2 projects-section:MO-2 the boxes sit one to a row on desktop and on a phone; on a wide desktop two to a row, the two in a row the same height; crossing 1440 changes it at once, with no motion', async () => {
      expectOneToARow(BOX_NAMES.map(boxElement));
      if (isPhone()) return;
      // A longer title makes the first box taller than the one beside it would be
      lengthenTitle(PORTFOLIO);
      await nextFrames(2);
      expect(boxOf(boxElement(PORTFOLIO)).height).toBeGreaterThan(
        boxOf(boxElement(DIARY)).height,
      );
      const motions = mostMotionsDuring(sectionOf(PROJECTS_SECTION), 1500);
      await resizeToWideDesktop();
      await nextFrames(1);
      expectTwoToARow(BOX_NAMES.map(boxElement));
      await resizeToDesktop();
      await nextFrames(1);
      expectOneToARow(BOX_NAMES.map(boxElement));
      expect(await motions).toBe(0);
    });

    it('projects-section:SEC-7 projects-section:DIA-6 projects-section:DIA-6-1 projects-section:DIA-6-2 each picture is its project drawing, shown as in any box with one case: as wide as the box, 4 wide to 3 tall, with no peek of another drawing; it follows the theme, apart from Diary to Paint painting, which stays exactly as it is in paper', async () => {
      const paintsIn = () => BOX_NAMES.map(name => paintOf(pictureOf(name)));
      for (const name of BOX_NAMES) {
        const picture = pictureOf(name);
        const drawings = picture.querySelectorAll('svg[role="img"]');
        expect(drawings).toHaveLength(1);
        const [drawing] = drawings;
        expect(drawing.getAttribute('aria-label')).toBe(
          PROJECTS.find(project => project.name === name)!.cases[0]
            .drawingLabel,
        );
        const {width, height, left} = boxOf(drawing);
        expect(Math.abs(width - boxOf(picture).width)).toBeLessThan(1);
        expect(Math.abs(left - boxOf(picture).left)).toBeLessThan(1);
        expect(Math.abs(width / height - 4 / 3)).toBeLessThan(0.01);
        expect(picture.scrollWidth).toBeLessThanOrEqual(picture.clientWidth);
      }
      // Diary to Paint's painting is an image, drawn in no theme colour
      expect(painting()).toBeTruthy();
      const paperPainting = paintingLook();
      expect(paperPainting.looks).toEqual(
        paperPainting.looks.map(() => UNTOUCHED),
      );
      expect(shapesOverPainting()).toEqual([]);

      const allowedIn = () =>
        new Set(THEME_COLOURS.map(name => resolveColour(`var(${name})`)));
      const paperPaints = paintsIn();
      const paperColours = allowedIn();
      for (const paints of paperPaints) {
        expect(paints.length).toBeGreaterThan(10);
        for (const colour of paints) expect(paperColours).toContain(colour);
      }
      document.documentElement.setAttribute('data-theme', 'ink');
      await nextFrames(2);
      const inkPaints = paintsIn();
      const inkColours = allowedIn();
      for (const [index, paints] of inkPaints.entries()) {
        for (const colour of paints) expect(inkColours).toContain(colour);
        expect(paints).not.toEqual(paperPaints[index]);
      }
      // The painting: the same image, in the same place, neither darkened nor tinted
      expect(paintingLook()).toEqual(paperPainting);
      expect(shapesOverPainting()).toEqual([]);
    });

    it('projects-section:ALL-3 projects-section:ALL-3-1 with four projects, View all does not show and the title line holds only the title', () => {
      expect(viewAll()).toEqual([]);
      // Nothing in the header sits beside the title, on its line
      const title = sectionTitle(PROJECTS_SECTION).element();
      const titleBox = boxOf(title);
      const header = title.closest('header')!;
      const besideTitle = Array.from(header.querySelectorAll('*')).filter(
        element => {
          if (element.contains(title) || title.contains(element)) return false;
          const {top, bottom} = boxOf(element);
          return top < titleBox.bottom && bottom > titleBox.top;
        },
      );
      expect(besideTitle).toEqual([]);
      expect(sectionOf(PROJECTS_SECTION).textContent).not.toContain('View all');
    });

    it('projects-section:SEC-5 View more on each of the four boxes shows the Coming soon banner', async () => {
      for (const name of BOX_NAMES) {
        const addressAtRest = window.location.href;
        pressViewMore(name);
        await expect.poll(() => banners().length).toBe(1);
        expect(window.location.href).toBe(addressAtRest);
        await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      }
    });

    it('projects-section:MO-1 nothing in Projects moves on its own: the pictures are already there, still, as the section scrolls into view', async () => {
      const section = sectionOf(PROJECTS_SECTION);
      const motions = mostMotionsDuring(section, 1000);
      section.scrollIntoView({behavior: 'instant'});
      await nextFrames(1);
      for (const name of BOX_NAMES) {
        const drawing = pictureOf(name).querySelector('svg')!;
        const {opacity, transform, visibility} = getComputedStyle(drawing);
        expect([opacity, transform, visibility]).toEqual([
          '1',
          'none',
          'visible',
        ]);
      }
      expect(await motions).toBe(0);
    });

    it('projects-section:R1 clicking the pictures does nothing: View more is the only way in', async () => {
      const section = sectionOf(PROJECTS_SECTION);
      expect(
        Array.from(section.querySelectorAll('a, button')).map(
          control => control.textContent,
        ),
      ).toEqual(BOX_NAMES.map(() => 'View more →'));
      const addressAtRest = window.location.href;
      for (const name of BOX_NAMES) {
        const drawing = pictureOf(name).querySelector('svg')!;
        drawing.scrollIntoView({block: 'center', behavior: 'instant'});
        await nextFrames(2);
        const scrollAtRest = window.scrollY;
        await userEvent.click(drawing);
        await nextFrames(10);
        expect(banners()).toHaveLength(0);
        expect(window.location.href).toBe(addressAtRest);
        expect(Math.abs(window.scrollY - scrollAtRest)).toBeLessThan(2);
      }
    });
  });

  describe("Diary to Paint's box", () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('projects-section:DIA-1 the picture shows, left to right, the diary page, an arrow pointing right and the painting between its rods, together in the middle top to bottom, with no text labelling them', () => {
      const pageBox = boxOf(diaryPage());
      const paintingBox = boxOf(painting());
      const arrow = arrowPaths();
      const arrowBox = unionOf(arrow.map(boxOf));
      expect(arrow.filter(pointsRight)).toHaveLength(1);
      expect(arrowBox.left).toBeGreaterThan(pageBox.right);
      expect(arrowBox.right).toBeLessThan(paintingBox.left);
      // The painting hangs between its rods: one above it, one below
      const [topRod, bottomRod] = rods();
      expect(rods()).toHaveLength(2);
      expect(boxOf(topRod).bottom).toBeLessThanOrEqual(paintingBox.top + 0.5);
      expect(boxOf(bottomRod).top).toBeGreaterThanOrEqual(
        paintingBox.bottom - 0.5,
      );
      // Together in the middle, top to bottom
      const together = unionOf([
        pageBox,
        arrowBox,
        paintingBox,
        boxOf(topRod),
        boxOf(bottomRod),
      ]);
      const pictureBox = boxOf(diaryDrawing());
      const middleOf = ({top, bottom}: DOMRect) => (top + bottom) / 2;
      expect(Math.abs(middleOf(together) - middleOf(pictureBox))).toBeLessThan(
        pictureBox.height * 0.01,
      );
      // No label: the only words are the diary's date, keywords and translations
      expect(drawnWords().sort()).toEqual(
        [DIARY_DATE, ...KEYWORDS, ...TRANSLATIONS].sort(),
      );
    });

    it('projects-section:DIA-2 the diary page has a margin line down its left side, the date Oct 10 2026 on its first line, and a wavy scribble on every other line but the keywords and their translations', () => {
      const scale = drawingScale();
      const pageBox = boxOf(diaryPage());
      const margin = boxOf(marginLine());
      expect(Math.abs(margin.top - pageBox.top)).toBeLessThan(1);
      expect(Math.abs(margin.bottom - pageBox.bottom)).toBeLessThan(1);
      expect(margin.left - pageBox.left).toBeLessThan(pageBox.width * 0.15);
      // The date: on the page, right of the margin, above every other line
      const date = drawnText(DIARY_DATE);
      const {left: dateLeft, baseline: dateBaseline} = textStart(date);
      expect(isInside(boxOf(date), pageBox)).toBe(true);
      expect(dateLeft).toBeGreaterThan(margin.right);
      const lines = scribbles();
      for (const line of lines) {
        expect(boxOf(line).top).toBeGreaterThan(dateBaseline);
      }
      for (const words of [...KEYWORDS, ...TRANSLATIONS]) {
        expect(textStart(drawnText(words)).baseline).toBeGreaterThan(
          dateBaseline + scale * 10,
        );
      }
      // Every other line is a wavy scribble
      expect(lines.length).toBeGreaterThanOrEqual(10);
      for (const line of lines) {
        const {width, height} = boxOf(line);
        expect(width).toBeGreaterThanOrEqual(scale * 9);
        expect(height).toBeGreaterThan(scale);
        expect(height).toBeLessThan(scale * 6);
      }
      // The page holds nothing but its margin, its scribbles and its words
      const words = onPage().filter(shape => shape instanceof SVGTextElement);
      expect(words.map(text => text.textContent).sort()).toEqual(
        [DIARY_DATE, ...KEYWORDS, ...TRANSLATIONS].sort(),
      );
      expect(onPage()).toHaveLength(1 + lines.length + words.length);
    });

    it('projects-section:DIA-3 the diary page shows its three keywords, each on a line of its own, spread down the page in diary order, each at a different place along its line with scribble beside it', () => {
      const scale = drawingScale();
      const pageBox = boxOf(diaryPage());
      const starts = KEYWORDS.map(words => textStart(drawnText(words)));
      // In diary order, top to bottom, each on a line of its own
      for (let index = 1; index < starts.length; index++) {
        expect(starts[index].baseline).toBeGreaterThan(
          starts[index - 1].baseline + scale * 20,
        );
      }
      // Spread down the page: the first in its upper half, the last in its lower third
      const [first] = starts;
      const last = starts[starts.length - 1];
      expect(first.baseline).toBeLessThan(pageBox.top + pageBox.height / 2);
      expect(last.baseline).toBeGreaterThan(
        pageBox.top + (pageBox.height * 2) / 3,
      );
      // Each at a different place along its line
      const lefts = starts.map(({left}) => left);
      for (const [index, left] of lefts.entries()) {
        for (const other of lefts.slice(index + 1)) {
          expect(Math.abs(left - other)).toBeGreaterThan(scale * 5);
        }
      }
      // Scribble beside each, on its line, not over it
      for (const {left, baseline} of starts) {
        const onItsLine = scribbles().filter(line => {
          const {top, bottom} = boxOf(line);
          return bottom > baseline - scale * 10 && top < baseline;
        });
        expect(onItsLine.length).toBeGreaterThan(0);
        for (const line of onItsLine) {
          const {left: lineLeft, right: lineRight} = boxOf(line);
          expect(lineRight <= left || lineLeft >= left + scale * 10).toBe(true);
        }
      }
    });

    it('projects-section:DIA-4 under each keyword, on the next line and starting where the keyword starts, is its translation, in larger type and paler', () => {
      const card = resolveColour('var(--card)');
      for (const [index, keywordWords] of KEYWORDS.entries()) {
        const keyword = drawnText(keywordWords);
        const translation = drawnText(TRANSLATIONS[index]);
        const {left: keywordLeft, baseline: keywordBaseline} =
          textStart(keyword);
        const {left: translationLeft, baseline: translationBaseline} =
          textStart(translation);
        const keywordStyle = getComputedStyle(keyword);
        const translationStyle = getComputedStyle(translation);
        const keywordSize = parseFloat(keywordStyle.fontSize);
        // The next line: below the keyword, and less than two lines down
        const drop = (translationBaseline - keywordBaseline) / drawingScale();
        expect(drop).toBeGreaterThan(keywordSize);
        expect(drop).toBeLessThan(keywordSize * 2);
        expect(Math.abs(translationLeft - keywordLeft)).toBeLessThan(0.5);
        // Larger type, and paler: less contrast with the paper
        expect(parseFloat(translationStyle.fontSize)).toBeGreaterThan(
          keywordSize,
        );
        expect(contrastOf(translationStyle.fill, card)).toBeLessThan(
          contrastOf(keywordStyle.fill, card),
        );
      }
    });

    it('projects-section:DIA-9 no word of the diary but the date and the three keywords with their translations is on the page, shown or hidden', () => {
      const drawing = diaryDrawing();
      expect(drawnWords().sort()).toEqual(
        [DIARY_DATE, ...KEYWORDS, ...TRANSLATIONS].sort(),
      );
      // Nothing hidden in the drawing: no title, description or embedded page
      expect(
        drawing.querySelectorAll('title, desc, metadata, foreignObject'),
      ).toHaveLength(0);
      // Chinese, wherever it is in the box's markup, attributes included, is a keyword
      const box = displayBox(DIARY).element();
      expect(box.outerHTML.match(/[\u3400-\u9fff]+/g)).toEqual(KEYWORDS);
      expect(
        sectionOf(PROJECTS_SECTION).outerHTML.match(/[\u3400-\u9fff]+/g),
      ).toEqual(KEYWORDS);
    });

    it('projects-section:DIA-5 the painting shows whole, a little shorter than the diary page, with a hairline edge, and a rod across its top and bottom reaching a little past it on both sides', async () => {
      const image = painting();
      const paintingBox = boxOf(image);
      // Whole: the shape of the image itself, inside the picture, clipped by nothing
      const {width, height} = await paintingFileSize();
      expect(
        Math.abs(paintingBox.width / paintingBox.height - width / height),
      ).toBeLessThan(0.005);
      expect(isInside(paintingBox, boxOf(diaryDrawing()))).toBe(true);
      for (
        let element: Element | null = image;
        element && element !== diaryPicture();
        element = element.parentElement
      ) {
        const {clipPath, mask} = getComputedStyle(element);
        expect([clipPath, mask]).toEqual(['none', 'none']);
      }
      // A little shorter than the diary page
      const pageHeight = boxOf(diaryPage()).height;
      expect(paintingBox.height).toBeLessThan(pageHeight);
      expect(paintingBox.height).toBeGreaterThan(pageHeight * 0.9);
      // A hairline edge around it
      const edges = Array.from(diaryDrawing().querySelectorAll('rect')).filter(
        rect => {
          const {left, top, right, bottom} = boxOf(rect);
          return (
            Math.abs(left - paintingBox.left) < 0.5 &&
            Math.abs(top - paintingBox.top) < 0.5 &&
            Math.abs(right - paintingBox.right) < 0.5 &&
            Math.abs(bottom - paintingBox.bottom) < 0.5
          );
        },
      );
      expect(edges).toHaveLength(1);
      const {stroke, fill, strokeWidth} = getComputedStyle(edges[0]);
      expect([stroke, fill, strokeWidth]).toEqual([
        resolveColour('var(--hairline)'),
        'none',
        '1px',
      ]);
      // A rod across its top and one across its bottom, each a little past both sides
      const scale = drawingScale();
      const [topRod, bottomRod] = rods().map(boxOf);
      expect(rods()).toHaveLength(2);
      expect(paintingBox.top - topRod.bottom).toBeGreaterThanOrEqual(0);
      expect(paintingBox.top - topRod.bottom).toBeLessThan(scale * 4);
      expect(bottomRod.top - paintingBox.bottom).toBeGreaterThanOrEqual(0);
      expect(bottomRod.top - paintingBox.bottom).toBeLessThan(scale * 4);
      for (const rod of [topRod, bottomRod]) {
        for (const overhang of [
          paintingBox.left - rod.left,
          rod.right - paintingBox.right,
        ]) {
          expect(overhang).toBeGreaterThan(scale * 2);
          expect(overhang).toBeLessThan(paintingBox.width * 0.1);
        }
      }
    });

    it('projects-section:DIA-7 projects-section:DIA-7-1 projects-section:DIA-7-2 the picture is the same drawing at each width: on a phone made smaller as a whole, keeping its shape, with nothing moved or left out', async () => {
      /** The drawing's scale, once each shape is checked to be placed by it alone */
      const checkDrawing = () => {
        const drawings = diaryPicture().querySelectorAll('svg[role="img"]');
        expect(drawings).toHaveLength(1);
        const drawing = diaryDrawing();
        const {a, b, c, d, e, f} = drawing.getScreenCTM()!;
        // The same scale across and down: the drawing keeps its shape
        expect([b, c]).toEqual([0, 0]);
        expect(Math.abs(a - d)).toBeLessThan(0.0001);
        const shapes = shapesOf(drawing);
        for (const shape of shapes) {
          const matrix = shape.getScreenCTM()!;
          const placement = [matrix.a, matrix.b, matrix.c, matrix.d];
          const offsets = [matrix.e - e, matrix.f - f];
          for (const [index, value] of placement.entries()) {
            expect(Math.abs(value - [a, b, c, d][index])).toBeLessThan(0.0001);
          }
          for (const offset of offsets) {
            expect(Math.abs(offset)).toBeLessThan(0.01);
          }
          const {display, visibility} = getComputedStyle(shape);
          expect(display).not.toBe('none');
          expect(visibility).toBe('visible');
        }
        // Nothing left out
        expect(drawnWords()).toHaveLength(
          [DIARY_DATE, ...KEYWORDS, ...TRANSLATIONS].length,
        );
        expect(drawing.querySelectorAll('image')).toHaveLength(1);
        return a;
      };
      const scale = checkDrawing();
      if (isPhone()) {
        expect(scale).toBeLessThan(1);
        return;
      }
      expect(scale).toBeGreaterThan(1);
      await resizeToWideDesktop();
      await nextFrames(2);
      checkDrawing();
    });

    it('projects-section:DIA-8 projects-section:DIA-8-1 projects-section:DIA-8-2 the box shows the title and description the owner wrote, neither cut short: the title on one line with View more, the whole description, on two lines on a phone', async () => {
      const [{title, description}] = PROJECTS.find(
        project => project.name === DIARY,
      )!.cases;
      // Not the placeholders the projects not written yet still show
      const [{title: placeholderTitle, description: placeholderDescription}] =
        PROJECTS[0].cases;
      expect(title).not.toBe(placeholderTitle);
      expect(description).not.toBe(placeholderDescription);
      const linesOf = (element: HTMLElement) =>
        Math.round(
          boxOf(element).height /
            parseFloat(getComputedStyle(element).lineHeight),
        );
      const checkText = () => {
        const heading = boxTitle(DIARY).element() as HTMLElement;
        const more = viewMore(DIARY);
        const shown = boxDescription(DIARY);
        expect(heading.textContent).toBe(title);
        expect(shown.textContent).toBe(description);
        // The title on one line, View more at its end
        expect(linesOf(heading)).toBe(1);
        const headingBox = boxOf(heading);
        const moreBox = boxOf(more);
        expect(moreBox.left).toBeGreaterThan(headingBox.right);
        const moreMiddle = (moreBox.top + moreBox.bottom) / 2;
        expect(moreMiddle).toBeGreaterThan(headingBox.top);
        expect(moreMiddle).toBeLessThan(headingBox.bottom);
        // The whole description: nothing cut, so no ellipsis
        expect(shown.scrollHeight).toBeLessThanOrEqual(shown.clientHeight);
        if (isPhone()) expect(linesOf(shown)).toBe(2);
        else expect(linesOf(shown)).toBeLessThanOrEqual(2);
      };
      checkText();
      if (isPhone()) return;
      await resizeToWideDesktop();
      await nextFrames(2);
      checkText();
    });
  });

  describe('with more than four projects', () => {
    beforeEach(async () => {
      await render(
        <ComingSoonBanner>
          <ProjectsSection
            section={PROJECTS_SECTION}
            tagline={PROJECTS_TAGLINE}
            projects={FIVE_PROJECTS}
          />
        </ComingSoonBanner>,
      );
    });

    it('projects-section:ALL-3 projects-section:ALL-3-2 projects-section:R2 View all shows at the right end of the title line, and the section still shows only four boxes', () => {
      const [link] = viewAll();
      const title = sectionTitle(PROJECTS_SECTION).element();
      const line = title.parentElement!;
      expect(line.contains(link)).toBe(true);
      const [lineBox, titleBox, linkBox] = [line, title, link].map(boxOf);
      expect(linkBox.left).toBeGreaterThan(titleBox.right);
      expect(lineBox.right - linkBox.right).toBeLessThan(1);
      // On the title's line: its middle within the title's height
      expect(linkBox.top + linkBox.height / 2).toBeGreaterThan(titleBox.top);
      expect(linkBox.top + linkBox.height / 2).toBeLessThan(titleBox.bottom);
      const section = sectionOf(PROJECTS_SECTION);
      expect(regionsIn(section)).toEqual(BOX_NAMES.map(boxElement));
      expect(section.textContent).not.toContain('A fifth project');
    });

    it('projects-section:ALL-1 projects-section:A3 View all looks like View more, and pointing at it underlines it at once, with no fade, on desktop, and changes nothing on a phone', async () => {
      const [link] = viewAll();
      const more = viewMore(PORTFOLIO);
      expect(link.textContent).toBe(VIEW_ALL);
      const lookOf = (element: Element) => {
        const {color, fontSize, fontWeight, letterSpacing, fontFamily} =
          getComputedStyle(element);
        return {color, fontSize, fontWeight, letterSpacing, fontFamily};
      };
      expect(lookOf(link)).toEqual(lookOf(more));
      expect(lookOf(link).color).toBe(resolveColour('var(--accent-text)'));
      const decoration = () => getComputedStyle(link).textDecorationLine;
      expect(decoration()).toBe('none');
      await userEvent.hover(link);
      await nextFrames(2);
      expect(motionsOn(link)).toEqual([]);
      if (isPhone()) {
        await nextFrames(8);
        expect(decoration()).toBe('none');
      } else {
        expect(decoration()).toBe('underline');
      }
    });

    it('projects-section:ALL-2 projects-section:A2 pressing View all shows the Coming soon banner and the page stays where it is; View all and View more share the one banner, and pressing either while it shows starts its time again', async () => {
      const addressAtRest = window.location.href;
      const scrollAtRest = window.scrollY;
      await userEvent.click(viewAll()[0]);
      await expect.poll(() => banners().length).toBe(1);
      expect(window.location.href).toBe(addressAtRest);
      expect(window.scrollY).toBe(scrollAtRest);
      await wait(400);
      pressViewMore(DIARY);
      await nextFrames(4);
      expect(banners()).toHaveLength(1);
      await wait(400);
      viewAll()[0].click();
      const pressedAgainAt = performance.now();
      await nextFrames(4);
      expect(banners()).toHaveLength(1);
      // Past the 1.3 s of the first press, the banner still shows
      await wait(800);
      expect(banners()).toHaveLength(1);
      expect(getComputedStyle(bannerBox()).opacity).toBe('1');
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      const shownFor = performance.now() - pressedAgainAt;
      expect(shownFor).toBeGreaterThan(1200);
      expect(shownFor).toBeLessThan(2000);
    });
  });
});
