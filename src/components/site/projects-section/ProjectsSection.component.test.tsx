// Spec: design/specs/projects-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {
  DESCRIPTION_PLACEHOLDER,
  PROJECTS,
  PROJECTS_TAGLINE,
  TITLE_PLACEHOLDER,
} from '@/content/projectsSection';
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
import {ProjectsSection} from './ProjectsSection';

const [, , PROJECTS_SECTION] = SECTIONS;

/** The four boxes' names, in order, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'Mars Portfolio',
  'Diary to Paint',
  'Idea Library',
  'Lets Cook',
];
const [PORTFOLIO, DIARY, IDEA_LIBRARY] = BOX_NAMES;

/** What each box's seal strip reads, in the same order: a stage after its name (SEC-2) */
const SEAL_NAMES = [
  'Mars Portfolio',
  'Diary to Paint - v0',
  'Idea Library - design phase',
  'Lets Cook',
];

/** The placeholders a box shows until its project's text is written */
const PLACEHOLDERS = [TITLE_PLACEHOLDER, DESCRIPTION_PLACEHOLDER];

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
/** An app icon keeps its own colours in both themes, as Claude's in the Idea Library drawing does */
const APP_ICON_COLOURS = ['--color-claude-tile', '--color-on-claude'];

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

/** The colours a picture's shapes are filled and stroked with: a mask's or a clip's shapes are never drawn, so they have none */
const paintOf = (picture: Element) =>
  Array.from(
    picture.querySelectorAll('rect, circle, ellipse, path, line, text'),
  )
    .filter(shape => !shape.closest('mask, clipPath'))
    .flatMap(shape => {
      const {fill, stroke} = getComputedStyle(shape);
      return [fill, stroke];
    })
    .filter(colour => colour !== 'none' && !colour.startsWith('url'));

/** What a painting or a photo left as it is looks like: no filter, fully opaque, blended normally */
const UNTOUCHED = {filter: 'none', opacity: '1', mixBlendMode: 'normal'};

/** A painting or a photo, with the picture it is drawn in */
interface ImageInPicture {
  picture: Element;
  image: Element;
}

/** The paintings and photos in the boxes' pictures */
const imagesIn = (pictures: readonly Element[]): ImageInPicture[] =>
  pictures.flatMap(picture =>
    Array.from(picture.querySelectorAll('image, img')).map(image => ({
      picture,
      image,
    })),
  );

/**
 * How a painting or a photo shows: its address, its place, and how it and
 * everything around it, up to its picture, is filtered, faded or blended
 */
const imageLook = ({picture, image}: ImageInPicture) => {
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
    address: image.getAttribute('href') ?? image.getAttribute('src'),
    box: [left, top, width, height].map(Math.round),
    looks: chain.map(element => {
      const {filter, opacity, mixBlendMode} = getComputedStyle(element);
      return {filter, opacity, mixBlendMode};
    }),
  };
};

/** The filled shapes drawn after an image that lie over it: none leaves it as it is */
const shapesOver = ({picture, image}: ImageInPicture) => {
  const imageBox = boxOf(image);
  const shapes = Array.from(
    picture.querySelectorAll(
      'rect, circle, ellipse, line, polyline, polygon, path, text, image, img',
    ),
  );
  return shapes
    .slice(shapes.indexOf(image) + 1)
    .filter(shape => {
      const {left, right, top, bottom} = boxOf(shape);
      const overlaps =
        left < imageBox.right - 1 &&
        right > imageBox.left + 1 &&
        top < imageBox.bottom - 1 &&
        bottom > imageBox.top + 1;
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

    it('projects-section:SEC-2 projects-section:SEC-2-1 projects-section:SEC-2-4 projects-section:SEC-2-5 projects-section:SEC-2-6 the four boxes are Mars Portfolio, Diary to Paint - v0, Idea Library - design phase and Lets Cook, in that order, each name on its seal strip, a stage written after a space, a hyphen and a space in the name own style, with nothing at the strip right end', () => {
      expect(regionsIn(sectionOf(PROJECTS_SECTION))).toEqual(
        BOX_NAMES.map(boxElement),
      );
      BOX_NAMES.forEach((name, index) => {
        const [strip] = boxParts(name);
        const [, nameLabel, ...rest] = Array.from(strip.children);
        // The name and its stage are one label, in one style
        expect(nameLabel.textContent).toBe(SEAL_NAMES[index]);
        expect(nameLabel.children).toHaveLength(0);
        expect(rest).toEqual([]);
        expect(strip.textContent).toBe(SEAL_NAMES[index]);
      });
    });

    it('projects-section:SEC-8 the Idea Library box shows the owner title and description, not placeholders; on a phone the title fits on one line and the description on two, neither cut with an ellipsis', () => {
      const [{title, description}] = PROJECTS.find(
        ({name}) => name === IDEA_LIBRARY,
      )!.cases;
      const titleLine = boxTitle(IDEA_LIBRARY).element() as HTMLElement;
      const descriptionLines = boxDescription(IDEA_LIBRARY);
      expect(titleLine.textContent).toBe(title);
      expect(descriptionLines.textContent).toBe(description);
      for (const placeholder of PLACEHOLDERS) {
        expect([title, description]).not.toContain(placeholder);
      }
      const linesOf = (element: HTMLElement) =>
        boxOf(element).height /
        parseFloat(getComputedStyle(element).lineHeight);
      // Nothing cut: all of each shows
      expect(titleLine.scrollWidth).toBeLessThanOrEqual(titleLine.clientWidth);
      expect(descriptionLines.scrollHeight).toBeLessThanOrEqual(
        descriptionLines.clientHeight,
      );
      if (!isPhone()) return;
      expect(linesOf(titleLine)).toBeCloseTo(1, 1);
      expect(linesOf(descriptionLines)).toBeCloseTo(2, 1);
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

    it('projects-section:SEC-7 each picture is its project drawing, shown as in any box with one case: as wide as the box, 4 wide to 3 tall, with no peek of another drawing; it follows the theme, apart from a painting or a photo in it, which looks the same in both themes', async () => {
      const paintsIn = () => BOX_NAMES.map(name => paintOf(pictureOf(name)));
      for (const name of BOX_NAMES) {
        const picture = pictureOf(name);
        // The drawing that shows: a drawing that moves also holds its still frame, shown only under reduced motion
        const drawings = Array.from(
          picture.querySelectorAll('svg[role="img"]'),
        ).filter(svg => svg.getClientRects().length > 0);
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
      // A painting or a photo, such as Diary to Paint's painting, is drawn in no theme colour
      const imagesInPictures = imagesIn(BOX_NAMES.map(pictureOf));
      expect(imagesInPictures.length).toBeGreaterThan(0);
      const paperImages = imagesInPictures.map(imageLook);
      for (const {looks} of paperImages) {
        expect(looks).toEqual(looks.map(() => UNTOUCHED));
      }
      for (const imageInPicture of imagesInPictures) {
        expect(shapesOver(imageInPicture)).toEqual([]);
      }

      const allowedIn = () =>
        new Set(
          [...THEME_COLOURS, ...APP_ICON_COLOURS].map(name =>
            resolveColour(`var(${name})`),
          ),
        );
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
      // Each painting or photo: the same, in the same place, neither darkened nor tinted
      expect(imagesInPictures.map(imageLook)).toEqual(paperImages);
      for (const imageInPicture of imagesInPictures) {
        expect(shapesOver(imageInPicture)).toEqual([]);
      }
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

    it('projects-section:MO-3 the Idea Library drawing is the only picture in Projects that moves on its own: the other three are already there, still, as the section scrolls into view', async () => {
      const section = sectionOf(PROJECTS_SECTION);
      const motions = mostMotionsDuring(section, 1000);
      section.scrollIntoView({behavior: 'instant'});
      await nextFrames(1);
      const drawingOf = (name: string) => pictureOf(name).querySelector('svg')!;
      for (const name of BOX_NAMES.filter(other => other !== IDEA_LIBRARY)) {
        const {opacity, transform, visibility} = getComputedStyle(
          drawingOf(name),
        );
        expect([opacity, transform, visibility]).toEqual([
          '1',
          'none',
          'visible',
        ]);
      }
      expect(await motions).toBe(0);
      // Of every picture, only the Idea Library drawing has a motion of its own
      const moving = Array.from(section.querySelectorAll('svg')).filter(
        svg =>
          svg.querySelector('animate, animateMotion, animateTransform, set') !==
            null || svg.getAnimations({subtree: true}).length > 0,
      );
      expect(moving).toEqual([drawingOf(IDEA_LIBRARY)]);
      // and it is moving
      const ideaLibrary = drawingOf(IDEA_LIBRARY) as unknown as SVGSVGElement;
      ideaLibrary.scrollIntoView({block: 'center', behavior: 'instant'});
      await expect
        .poll(() => ideaLibrary.getCurrentTime(), {timeout: 3000})
        .toBeGreaterThan(0.2);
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
