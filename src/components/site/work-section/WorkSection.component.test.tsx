// Spec: design/specs/work-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {WORK_CASES, WORK_TAGLINE} from '@/content/workSection';
import {
  isPhone,
  nextFrames,
  renderHomePage,
  resolveColour,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  banners,
  boxParts,
  displayBox,
  viewMore,
} from '../../../../test/component/displayBox';
import {mostMotionsDuring} from '../../../../test/component/productSection';

const [, , , WORK] = SECTIONS;

/** The three boxes' names, top to bottom, as the spec writes them (SEC-2) */
const BOX_NAMES = [
  'App - Jarvis',
  'Systems - Email V2 Migration',
  'Platform - Chase Commerce Center',
];
const boxOf = (element: Element) => element.getBoundingClientRect();
const boxElement = (name: string) => displayBox(name).element() as HTMLElement;

/** The section's content, as wide as its heading: the width the last box takes */
const contentOf = () =>
  sectionTitle(WORK).element().closest('header') as HTMLElement;

/**
 * What a reader sees between each two boxes: every element between them that
 * is displayed at this width, the level arrow on desktop and the zoom lines on
 * a phone.
 */
const shownBetweenBoxes = () =>
  BOX_NAMES.slice(0, -1).map((name, index) => {
    const shown: SVGSVGElement[] = [];
    let element = boxElement(name).nextElementSibling;
    while (element && element !== boxElement(BOX_NAMES[index + 1])) {
      if (element.getClientRects().length > 0) {
        shown.push(element as SVGSVGElement);
      }
      element = element.nextElementSibling;
    }
    return shown;
  });

/** The level arrows on desktop, or the zoom lines on a phone: one drawing between each two boxes */
const levelMarks = () => shownBetweenBoxes().flat();

/** A line's two ends where they are drawn on the screen, its top end first */
const lineEnds = (line: SVGLineElement) => {
  const matrix = line.getScreenCTM()!;
  const pointAt = (xAttribute: string, yAttribute: string) =>
    new DOMPoint(
      Number(line.getAttribute(xAttribute)),
      Number(line.getAttribute(yAttribute)),
    ).matrixTransform(matrix);
  const [start, end] = [pointAt('x1', 'y1'), pointAt('x2', 'y2')];
  return start.y < end.y
    ? {top: start, bottom: end}
    : {top: end, bottom: start};
};

/** The figure a box shows at this width: its drawing that is displayed */
const shownFigure = (name: string) => {
  const [, picture] = boxParts(name);
  const shown = Array.from(
    picture.querySelectorAll<SVGSVGElement>('svg[role="img"]'),
  ).filter(svg => svg.getClientRects().length > 0);
  expect(shown).toHaveLength(1);
  return shown[0];
};

describe('work section', () => {
  beforeEach(async () => {
    await renderHomePage();
  });

  it('work-section:SEC-1 the section shows its title, the tagline and the three boxes, from top to bottom', () => {
    const parts = [
      sectionTitle(WORK).element(),
      // Found in the section: the Projects section's placeholder reads the same
      sectionOf(WORK).querySelector('header p')!,
      ...BOX_NAMES.map(boxElement),
    ];
    const section = sectionOf(WORK);
    for (const part of parts) expect(section.contains(part)).toBe(true);
    expect(parts[1].textContent).toBe(WORK_TAGLINE);
    expect(section.querySelectorAll('[role="region"]')).toHaveLength(3);
    const boxes = parts.map(boxOf);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    }
  });

  it('work-section:SEC-2 work-section:SEC-2-1 work-section:SEC-2-2 work-section:SEC-2-3 the three boxes are App - Jarvis, Systems - Email V2 Migration and Platform - Chase Commerce Center, each name on its seal strip, with nothing at the strip right end', () => {
    const regions = Array.from(
      sectionOf(WORK).querySelectorAll('[role="region"]'),
    );
    expect(regions).toEqual(BOX_NAMES.map(boxElement));
    for (const name of BOX_NAMES) {
      const [strip] = boxParts(name);
      const [, nameLabel, ...rest] = Array.from(strip.children);
      expect(nameLabel.textContent).toBe(name);
      expect(rest).toEqual([]);
      expect(strip.textContent).toBe(name);
    }
  });

  it('work-section:SEC-6 work-section:SEC-6-1 work-section:SEC-6-2 each box is wider than the one above and the last is as wide as the content: on desktop all on the left, about two thirds and four fifths above it; on a phone all centred, about seven tenths and a little under nine tenths', () => {
    const content = boxOf(contentOf());
    const [first, second, last] = BOX_NAMES.map(name =>
      boxOf(boxElement(name)),
    );
    for (const box of [first, second, last]) {
      if (isPhone()) {
        const middle = box.left + box.width / 2;
        expect(
          Math.abs(middle - (content.left + content.width / 2)),
        ).toBeLessThan(1);
      } else {
        expect(Math.abs(box.left - content.left)).toBeLessThan(1);
      }
    }
    expect(Math.abs(last.width - content.width)).toBeLessThan(1);
    const firstShare = first.width / content.width;
    const secondShare = second.width / content.width;
    expect(secondShare).toBeGreaterThan(firstShare);
    expect(secondShare).toBeLessThan(1);
    if (isPhone()) {
      expect(firstShare).toBeGreaterThan(0.67);
      expect(firstShare).toBeLessThan(0.75);
      expect(secondShare).toBeGreaterThan(0.83);
      expect(secondShare).toBeLessThan(0.89);
    } else {
      expect(firstShare).toBeGreaterThan(0.6);
      expect(firstShare).toBeLessThan(0.7);
      expect(secondShare).toBeGreaterThan(0.77);
      expect(secondShare).toBeLessThan(0.85);
    }
  });

  it('work-section:SEC-7 work-section:SEC-7-1 work-section:SEC-7-2 between each two boxes, nothing but a level arrow down from the middle of the upper box on desktop, or on a phone the zoom lines from the upper box bottom corners to the lower box top corners', () => {
    const between = shownBetweenBoxes();
    expect(between).toHaveLength(2);
    const red = resolveColour('var(--accent)');
    const expectThinRedDashed = (stroke: SVGGeometryElement) => {
      const {
        stroke: colour,
        strokeWidth,
        strokeDasharray,
      } = getComputedStyle(stroke);
      expect(colour).toBe(red);
      expect(parseFloat(strokeWidth)).toBe(1);
      expect(strokeDasharray).not.toBe('none');
    };
    between.forEach((shown, index) => {
      // Nothing else is between the two boxes
      expect(shown).toHaveLength(1);
      const [mark] = shown;
      const upper = boxOf(boxElement(BOX_NAMES[index]));
      const lower = boxOf(boxElement(BOX_NAMES[index + 1]));
      // From the upper box's bottom edge to the lower box's top edge
      expect(Math.abs(boxOf(mark).top - upper.bottom)).toBeLessThan(1);
      expect(Math.abs(boxOf(mark).bottom - lower.top)).toBeLessThan(1);
      if (isPhone()) {
        // No arrow: two straight lines, and no arrow head
        expect(mark.querySelectorAll('path')).toHaveLength(0);
        const lines = Array.from(mark.querySelectorAll('line'));
        expect(lines).toHaveLength(2);
        const ends = lines.map(lineEnds);
        const [left, right] = ends.sort(
          (one, other) => one.top.x - other.top.x,
        );
        const {top: leftTop, bottom: leftBottom} = left;
        const {top: rightTop, bottom: rightBottom} = right;
        const corners = [
          [leftTop, upper.left, upper.bottom],
          [leftBottom, lower.left, lower.top],
          [rightTop, upper.right, upper.bottom],
          [rightBottom, lower.right, lower.top],
        ] as const;
        for (const [point, cornerX, cornerY] of corners) {
          expect(Math.abs(point.x - cornerX)).toBeLessThan(1);
          expect(Math.abs(point.y - cornerY)).toBeLessThan(1);
        }
        for (const line of lines) expectThinRedDashed(line);
      } else {
        const [shaft, head] = Array.from(mark.querySelectorAll('path'));
        const shaftBox = boxOf(shaft);
        expect(
          Math.abs(
            shaftBox.left + shaftBox.width / 2 - (upper.left + upper.width / 2),
          ),
        ).toBeLessThan(1);
        expect(shaftBox.height).toBeGreaterThan(boxOf(mark).height * 0.8);
        expectThinRedDashed(shaft);
        // The head's tip is its lowest point, at the shaft's bottom
        const length = head.getTotalLength();
        const tip = head.getPointAtLength(length / 2);
        expect(tip.y).toBeGreaterThan(head.getPointAtLength(0).y);
        expect(tip.y).toBeGreaterThan(head.getPointAtLength(length).y);
        expect(getComputedStyle(head).stroke).toBe(red);
      }
    });
  });

  it('work-section:FIG-1 each box picture is its complexity figure, as wide as the box, with no peek of another drawing', () => {
    for (const name of BOX_NAMES) {
      const [, picture] = boxParts(name);
      const figure = shownFigure(name);
      expect(Math.abs(boxOf(figure).width - boxOf(picture).width)).toBeLessThan(
        1,
      );
      expect(Math.abs(boxOf(figure).left - boxOf(picture).left)).toBeLessThan(
        1,
      );
      expect(picture.querySelectorAll('button, a')).toHaveLength(0);
    }
  });

  it('work-section:SEC-5 View more on each of the three boxes is a link to its own case page, never the Coming soon banner', () => {
    WORK_CASES.forEach(({name, cases: [workCase]}) => {
      const more = viewMore(name);
      expect(more.tagName).toBe('A');
      expect(more.getAttribute('href')).toBe(workCase.href);
    });
    // Three boxes, three pages
    const pages = WORK_CASES.map(({cases: [{href}]}) => href);
    expect(new Set(pages).size).toBe(BOX_NAMES.length);
  });

  it('work-section:MO-2 nothing in Work moves on its own: the level arrows, the zoom lines and the figures are already there as the section scrolls into view', async () => {
    const section = sectionOf(WORK);
    const motions = mostMotionsDuring(section, 1000);
    section.scrollIntoView({behavior: 'instant'});
    await nextFrames(1);
    for (const element of [...levelMarks(), ...BOX_NAMES.map(shownFigure)]) {
      const {opacity, transform, visibility} = getComputedStyle(element);
      expect([opacity, transform, visibility]).toEqual([
        '1',
        'none',
        'visible',
      ]);
    }
    expect(await motions).toBe(0);
  });

  it('work-section:R2 clicking the level arrows, the zoom lines or the figures does nothing', async () => {
    const addressAtRest = window.location.href;
    for (const target of [...levelMarks(), ...BOX_NAMES.map(shownFigure)]) {
      target.scrollIntoView({block: 'center', behavior: 'instant'});
      await nextFrames(2);
      const scrollAtRest = window.scrollY;
      await userEvent.click(target);
      await nextFrames(10);
      expect(banners()).toHaveLength(0);
      expect(window.location.href).toBe(addressAtRest);
      expect(Math.abs(window.scrollY - scrollAtRest)).toBeLessThan(2);
    }
  });
});
