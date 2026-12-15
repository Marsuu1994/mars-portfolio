// Spec: design/specs/common/drawing-lines.md
import {describe, expect, it} from 'vitest';
import {commands, page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {Drawing} from '@/content/drawings';
import {nextFrames, resolveColour} from '../../../../test/component/homePage';
import {movingDrawing} from '../../../../test/component/movingDrawing';
import {readDrawing} from '../../../../test/specBoundAutonomy';
import {COMPACT_DRAWING_CANVAS} from './constants';
import {DrawingFigure} from './DrawingFigure';
import {MOMENTS} from './spec-bound-autonomy/scene';

const DRAWINGS = Object.values(Drawing);

/** The colours a firm line takes, and its halo, in each theme (GOLD-2, design/design-language/themes.md) */
const PAPER_LOOK = {
  lines: ['rgb(69, 57, 42)', 'rgb(58, 48, 32)'],
  halo: 'drop-shadow(rgba(214, 178, 96, 0.5) 0px 0px 1.2px) drop-shadow(rgba(214, 178, 96, 0.22) 0px 0px 3.5px)',
};
const INK_LOOK = {
  lines: ['rgb(245, 238, 219)'],
  halo: 'drop-shadow(rgba(230, 204, 138, 0.55) 0px 0px 1.2px) drop-shadow(rgba(230, 204, 138, 0.18) 0px 0px 3.5px)',
};

/** The three ways a page shows a theme: paper, the ink theme picked, and ink followed from a dark system */
const THEMES = [
  {
    name: 'paper',
    look: PAPER_LOOK,
    show: async () => {},
  },
  {
    name: 'ink',
    look: INK_LOOK,
    show: async () => {
      document.documentElement.dataset.theme = 'ink';
    },
  },
  {
    name: 'ink from a dark system',
    look: INK_LOOK,
    show: async () => {
      await commands.emulateMedia({colorScheme: 'dark'});
    },
  },
];

const SHAPES = 'path, rect, circle, ellipse, line, polyline, polygon';

/** Every drawing on the site, one under another */
const renderEveryDrawing = () =>
  render(
    <>
      {DRAWINGS.map(drawing => (
        <figure key={drawing} data-drawing={drawing}>
          <DrawingFigure drawing={drawing} label={drawing} />
        </figure>
      ))}
    </>,
  );

const figureOf = (drawing: Drawing) =>
  document.querySelector(`[data-drawing="${drawing}"]`)!;

/** The colours a shape is painted in: its outline, when it has one, and its fill */
const paintsOf = (shape: Element) => {
  const {stroke, fill, strokeWidth} = getComputedStyle(shape);
  return [
    ...(stroke !== 'none' && parseFloat(strokeWidth) > 0 ? [stroke] : []),
    ...(fill !== 'none' ? [fill] : []),
  ];
};

/** The filter an element or any of its parents up to its drawing puts on it, other than its own */
const parentFilters = (element: Element) => {
  const filters: string[] = [];
  for (
    let parent = element.parentElement;
    parent && parent.tagName !== 'FIGURE';
    parent = parent.parentElement
  ) {
    const {filter} = getComputedStyle(parent);
    if (filter !== 'none') filters.push(filter);
  }
  return filters;
};

/** Every drawing's shapes and words, as the page draws them now */
const readDrawings = () =>
  DRAWINGS.map(drawing => {
    const figure = figureOf(drawing);
    return {
      drawing,
      shapes: Array.from(figure.querySelectorAll(SHAPES)),
      words: Array.from(figure.querySelectorAll('text')),
    };
  });

/** Long enough for a halo that breathed or flickered to have changed */
const WATCH_MS = 700;

/**
 * The two widths the halo is measured at, the second twice the first: wide
 * enough that the halo spans several of the screen's pixels, the drawing
 * cut down to the part around its rail so it fits a phone
 */
const NARROW_WIDTH = 400;
const WIDE_WIDTH = 2 * NARROW_WIDTH;
/**
 * Each drawing shows through a window narrower than a phone, over its rail:
 * the rail sits this far in from the window's left edge
 */
const CLIP = {width: 200, railInset: 40};

/**
 * Where the halo is measured in the Portfolio drawing, in its own units: a
 * row across its rail's firm line, between two of its dots and clear of
 * everything else, from just outside the line to well past its halo, and a
 * point further along the row where only the desk's wash shows
 */
const RAIL = {x: 304, outline: 1.3};
const ROW_Y = 118;
const HALO_FROM = 1.5;
const HALO_TO = 14;
const WASH_X = 326;

/** The firm lines of every drawing, with the halo each carries now */
const halosNow = () =>
  Array.from(document.querySelectorAll(SHAPES))
    .filter(shape => getComputedStyle(shape).filter !== 'none')
    .map(shape => getComputedStyle(shape).filter);

/** An element as the screen shows it, as pixels */
const pixelsOf = async (element: HTMLElement) => {
  const base64 = await page.screenshot({element, save: false});
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d')!;
  context.drawImage(image, 0, 0);
  return {
    pixels: context.getImageData(0, 0, image.width, image.height),
    // Device pixels to a CSS pixel
    scale: image.width / element.getBoundingClientRect().width,
  };
};

/** The Portfolio drawing, `width` pixels wide */
const renderPortfolioAt = (width: number) => (
  <div data-width={width} style={{width: CLIP.width, overflow: 'hidden'}}>
    <div
      style={{
        width,
        marginLeft:
          CLIP.railInset - (RAIL.x * width) / COMPACT_DRAWING_CANVAS.width,
      }}
    >
      <DrawingFigure drawing={Drawing.Portfolio} label="portfolio" />
    </div>
  </div>
);

/**
 * How much halo shows beside the Portfolio drawing's rail, where it is shown
 * `width` pixels wide: how far each pixel of the row is from the wash's
 * colour, summed, in CSS pixels
 */
const haloBesideRail = async (width: number) => {
  const holder = document.querySelector<HTMLElement>(
    `[data-width="${width}"]`,
  )!;
  const svg = holder.querySelector('svg')!;
  const {pixels, scale} = await pixelsOf(holder);
  const holderBox = holder.getBoundingClientRect();
  const svgBox = svg.getBoundingClientRect();
  const unit = svgBox.width / svg.viewBox.baseVal.width;
  const toPixelX = (drawingX: number) =>
    Math.round((svgBox.left - holderBox.left + drawingX * unit) * scale);
  const pixelY = Math.round(
    (svgBox.top - holderBox.top + ROW_Y * unit) * scale,
  );
  const {data, width: rowLength} = pixels;
  const colourAt = (column: number) =>
    Array.from(
      data.slice(
        (pixelY * rowLength + column) * 4,
        (pixelY * rowLength + column) * 4 + 3,
      ),
    );
  const wash = colourAt(toPixelX(WASH_X));
  const lineRight = RAIL.x + RAIL.outline / 2;
  let halo = 0;
  for (
    let column = toPixelX(lineRight + HALO_FROM);
    column <= toPixelX(lineRight + HALO_TO);
    column++
  ) {
    halo += colourAt(column).reduce(
      (sum, channel, index) => sum + Math.abs(channel - wash[index]),
      0,
    );
  }
  return halo / scale;
};

describe('Drawing lines', () => {
  for (const {
    name,
    look: {lines, halo},
    show,
  } of THEMES) {
    it(`drawing-lines:GOLD-1 drawing-lines:GOLD-2 drawing-lines:GOLD-2-1 drawing-lines:GOLD-2-2 drawing-lines:GOLD-3 every firm line in every drawing has the gold halo, and nothing else does, in ${name}`, async () => {
      await show();
      await renderEveryDrawing();
      await nextFrames();
      const ink = resolveColour('var(--ink)');
      const inkSoft = resolveColour('var(--ink-soft)');

      for (const {drawing, shapes, words} of readDrawings()) {
        const firmLines = shapes.filter(shape =>
          paintsOf(shape).some(paint => lines.includes(paint)),
        );

        // GOLD-1: every drawing has firm lines, each carries the halo, and none is left in the page's ink
        expect(firmLines.length, drawing).toBeGreaterThan(0);
        for (const line of firmLines) {
          expect(getComputedStyle(line).filter, drawing).toBe(halo);
        }
        for (const shape of shapes) {
          expect(paintsOf(shape), drawing).not.toContain(ink);
          expect(paintsOf(shape), drawing).not.toContain(inkSoft);
        }

        // GOLD-3: every other shape has no halo, from itself or a group around it
        for (const shape of shapes.filter(
          shape => !firmLines.includes(shape),
        )) {
          expect(getComputedStyle(shape).filter, drawing).toBe('none');
        }
        for (const shape of shapes) {
          expect(parentFilters(shape), drawing).toEqual([]);
        }

        // GOLD-3: the words keep their colours, and no word glows
        for (const word of words) {
          expect(lines, drawing).not.toContain(getComputedStyle(word).fill);
          expect(getComputedStyle(word).filter, drawing).toBe('none');
          expect(parentFilters(word), drawing).toEqual([]);
        }
      }

      // GOLD-3: the words are still in the page's ink
      const wordFills = readDrawings().flatMap(({words}) =>
        words.map(word => getComputedStyle(word).fill),
      );
      expect(wordFills).toContain(ink);
      expect(wordFills).toContain(inkSoft);
    });
  }

  it('drawing-lines:GOLD-4 the halo is still: it neither breathes nor flickers, while a drawing plays too', async () => {
    await renderEveryDrawing();
    const spec = movingDrawing(
      () => figureOf(Drawing.SpecBoundAutonomy),
      readDrawing,
    );
    figureOf(Drawing.SpecBoundAutonomy).scrollIntoView({block: 'start'});
    await spec.expectPlaying();
    const before = halosNow();
    expect(before.length).toBeGreaterThan(0);
    await new Promise(resolve => setTimeout(resolve, WATCH_MS));
    expect(await spec.isRunning()).toBe(true);
    expect(halosNow()).toEqual(before);
    // No motion runs on a firm line's halo
    for (const shape of document.querySelectorAll(SHAPES)) {
      if (getComputedStyle(shape).filter === 'none') continue;
      expect(
        shape
          .getAnimations()
          .flatMap(animation =>
            (animation.effect as KeyframeEffect).getKeyframes(),
          )
          .some(keyframe => 'filter' in keyframe),
      ).toBe(false);
    }
  });

  it("drawing-lines:GOLD-5 the halo is drawn at the drawing's own scale: a drawing shown twice as wide has twice as wide a halo", async () => {
    document.documentElement.dataset.theme = 'ink';
    await render(
      <>
        {renderPortfolioAt(NARROW_WIDTH)}
        {renderPortfolioAt(WIDE_WIDTH)}
      </>,
    );
    await nextFrames();
    const narrow = await haloBesideRail(NARROW_WIDTH);
    const wide = await haloBesideRail(WIDE_WIDTH);
    expect(narrow).toBeGreaterThan(0);
    expect(wide / narrow).toBeGreaterThan(1.6);
    expect(wide / narrow).toBeLessThan(2.4);
  });

  it('drawing-lines:GOLD-6 drawing-lines:GOLD-7 in Spec-Bound Autonomy, the signals keep the halo while they run, and a lock has it only while not yet tested', async () => {
    await render(
      <figure data-drawing={Drawing.SpecBoundAutonomy}>
        <DrawingFigure
          drawing={Drawing.SpecBoundAutonomy}
          label={Drawing.SpecBoundAutonomy}
        />
      </figure>,
    );
    const spec = movingDrawing(
      () => figureOf(Drawing.SpecBoundAutonomy),
      readDrawing,
    );
    await spec.expectPlaying();
    const frames = await spec.filmDrawing(MOMENTS.playLength);

    // GOLD-6: every signal that shows carries the halo, in every frame it runs in
    const signals = frames.flatMap(frame => frame.signals);
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.every(({glows}) => glows)).toBe(true);
    const moved = new Set(signals.map(({x, y}) => `${x} ${y}`));
    expect(moved.size).toBeGreaterThan(10);

    // GOLD-6, GOLD-7: a lock not yet tested has the halo; one passed or failed has none
    const locks = frames.flatMap(frame => Object.values(frame.locks));
    for (const {state, halo} of locks) {
      expect(halo, state).toEqual(
        state === 'untested' ? [true, true] : [false, false],
      );
    }
    expect(new Set(locks.map(({state}) => state))).toEqual(
      new Set(['untested', 'passed', 'failed']),
    );
    // GOLD-7: a lock takes the gold back as it goes back to not yet tested
    const intStates = frames.map(frame => frame.locks.INT.state);
    const failedAt = intStates.indexOf('failed');
    expect(failedAt).toBeGreaterThan(-1);
    expect(intStates.slice(failedAt)).toContain('untested');
  });
});
