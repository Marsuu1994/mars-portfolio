// Spec: design/specs/projects-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {PROJECTS, PROJECTS_TAGLINE} from '@/content/projectsSection';
import {SECTIONS} from '@/content/sections';
import {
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

/** The theme's colours a picture may be drawn in (SEC-4) */
const THEME_COLOURS = [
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

/** The boxes sit one to a row, top to bottom, all as wide as the first. */
const expectOneToARow = (names: readonly string[]) => {
  const boxes = names.map(name => boxOf(boxElement(name)));
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    expect(boxes[i].left).toBe(boxes[0].left);
    expect(boxes[i].width).toBe(boxes[0].width);
  }
};

/**
 * The boxes sit two to a row, left to right and then top to bottom, all the
 * same width, and the two in a row the same height.
 */
const expectTwoToARow = (names: readonly string[]) => {
  const [first, second, third, fourth] = names.map(name =>
    boxOf(boxElement(name)),
  );
  for (const [left, right] of [
    [first, second],
    [third, fourth],
  ]) {
    expect(right.top).toBe(left.top);
    expect(right.left).toBeGreaterThan(left.right);
    expect(right.height).toBe(left.height);
  }
  expect(third.top).toBeGreaterThan(first.bottom);
  expect(third.left).toBe(first.left);
  for (const box of [second, third, fourth]) {
    expect(box.width).toBe(first.width);
  }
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

    it('SEC-1 the section shows its title line, the tagline and the projects boxes, from top to bottom', () => {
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

    it('SEC-2 the four boxes are Mars Portfolio, Diary to Paint, Idea Library and Lets Cook, in that order, each name on its seal strip, with nothing at the strip right end', () => {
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

    it('SEC-3 MO-2 the boxes sit one to a row on desktop and on a phone; on a wide desktop two to a row, the two in a row the same height; crossing 1440 changes it at once, with no motion', async () => {
      expectOneToARow(BOX_NAMES);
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
      expectTwoToARow(BOX_NAMES);
      await resizeToDesktop();
      await nextFrames(1);
      expectOneToARow(BOX_NAMES);
      expect(await motions).toBe(0);
    });

    it('SEC-4 each picture is its project drawing, as wide as the box, 4 wide to 3 tall, with no peek of another drawing, and it follows the theme', async () => {
      const paintsIn = () => BOX_NAMES.map(name => paintOf(pictureOf(name)));
      for (const name of BOX_NAMES) {
        const picture = pictureOf(name);
        const drawings = picture.querySelectorAll('svg[role="img"]');
        expect(drawings).toHaveLength(1);
        const [drawing] = drawings;
        expect(drawing.getAttribute('aria-label')).toBe(
          PROJECTS.find(project => project.name === name)!.pictureLabel,
        );
        const {width, height, left} = boxOf(drawing);
        expect(Math.abs(width - boxOf(picture).width)).toBeLessThan(1);
        expect(Math.abs(left - boxOf(picture).left)).toBeLessThan(1);
        expect(Math.abs(width / height - 4 / 3)).toBeLessThan(0.01);
        expect(picture.scrollWidth).toBeLessThanOrEqual(picture.clientWidth);
      }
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
    });

    it('ALL-3 with four projects, View all does not show and the title line holds only the title', () => {
      expect(viewAll()).toEqual([]);
      const title = sectionTitle(PROJECTS_SECTION).element();
      expect(title.parentElement?.tagName).toBe('HEADER');
      expect(sectionOf(PROJECTS_SECTION).textContent).not.toContain('View all');
    });

    it('SEC-5 View more on each of the four boxes shows the Coming soon banner', async () => {
      for (const name of BOX_NAMES) {
        const addressAtRest = window.location.href;
        pressViewMore(name);
        await expect.poll(() => banners().length).toBe(1);
        expect(window.location.href).toBe(addressAtRest);
        await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
      }
    });

    it('MO-1 nothing in Projects moves on its own: the pictures are already there, still, as the section scrolls into view', async () => {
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

    it('R1 clicking the pictures does nothing: View more is the only way in', async () => {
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

    it('ALL-3 R2 View all shows at the right end of the title line, and the section still shows only four boxes', () => {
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

    it('ALL-1 A3 View all looks like View more, and pointing at it underlines it at once, with no fade, on desktop, and changes nothing on a phone', async () => {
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

    it('ALL-2 A2 pressing View all shows the Coming soon banner and the page stays where it is; View all and View more share the one banner, and pressing either while it shows starts its time again', async () => {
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
