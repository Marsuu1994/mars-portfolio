/**
 * The parts of the building site that never move: the ground, the signs, the
 * crane, the mixer's frame, the heap, the pile rig's frame and the foreman's
 * crate. The page draws them once, and again when the theme, the size or the
 * fonts change. The signs' words are here, where the page's fonts are.
 */
import {SITE_WORDS, type SiteLayout} from './constants';
import {type Pencil, QUIET, SINGLE, SiteColour} from './pencil';
import {
  CRANE_OPACITY,
  CRATE_HEIGHT,
  craneOf,
  pitFloorOf,
  rigTopOf,
} from './siteParts';
import {type Point, mix, progress, scatter} from './siteMaths';

export interface SiteFonts {
  serif: string;
  mono: string;
}

/** Hatching and stones under the ground, thinning out as they go down */
const drawSoil = ({circle, line}: Pencil, layout: SiteLayout) => {
  const {width, height, groundY, rigX, pit, groundWords} = layout;
  const [pitLeft] = pit;
  const pitFloor = pitFloorOf(layout);
  /** Clear of the piles, the pit and the words */
  const isKeptClear = (atX: number, atY: number) =>
    Math.abs(atX - rigX) < 18 ||
    (atX > pitLeft - 12 && atY < pitFloor + 8) ||
    (atY > groundY + 58 && atY < groundY + 88 && atX < groundWords.clearTo);
  const count = Math.round((width * (height - groundY)) / 560);
  for (let i = 0; i < count; i++) {
    const atX = mix(6, width - 14, scatter(3 + i * 1.7));
    const atY = mix(groundY + 9, height - 4, scatter(43 + i * 2.9));
    if (isKeptClear(atX, atY)) continue;
    const strength = 1 - progress(atY, groundY + 20, height + 8);
    const look = {...QUIET, width: 0.9, colour: SiteColour.Faint, seed: i};
    if (i % 6 === 0) {
      circle([atX, atY], 1.6 + scatter(i) * 2.2, {
        ...look,
        opacity: 0.3 + strength * 0.6,
      });
    } else {
      line(
        [atX, atY],
        [atX + 5 + scatter(i + 9) * 6, atY - 3 - scatter(i + 5) * 3],
        {...look, opacity: 0.25 + strength * 0.6},
      );
    }
  }
};

/** The ground's surface with the pit cut out, two layers under it, and the words in it */
const drawGround = (pencil: Pencil, layout: SiteLayout, {mono}: SiteFonts) => {
  const {path, text} = pencil;
  const {width, groundY, rigX, pit, groundWords} = layout;
  const [pitLeft, pitRight] = pit;
  const pitFloor = pitFloorOf(layout);
  drawSoil(pencil, layout);
  const layer = {width: 0.9, colour: SiteColour.Faint, hasHalo: false};
  path(
    [
      [0, groundY + 50],
      [width * 0.3, groundY + 46],
      [width * 0.62, groundY + 54],
      [width, groundY + 48],
    ],
    layer,
  );
  path(
    [
      [0, groundY + 96],
      [width * 0.4, groundY + 100],
      [width, groundY + 94],
    ],
    {...layer, opacity: 0.7},
  );
  const {lines, fontSize, letterSpacing} = groundWords;
  for (const {words, at} of lines) {
    text(words, at, {
      font: `600 ${fontSize}px ${mono}`,
      colour: SiteColour.Muted,
      align: 'left',
      letterSpacing,
    });
  }
  path(
    [
      [0, groundY],
      [rigX - 60, groundY],
      [pitLeft, groundY],
      [pitLeft + 5, pitFloor],
      [pitRight - 5, pitFloor],
      [pitRight, groundY],
      [width, groundY],
    ],
    {width: 1.7, seed: 5},
  );
};

const STRIPE = {step: 14, width: 7, barHeight: 7};

/** A bar striped red, as on a barrier */
const drawStripedBar = (
  {context, colours, rect}: Pencil,
  [left, top]: Point,
  width: number,
) => {
  const {step, width: stripe, barHeight} = STRIPE;
  context.save();
  context.beginPath();
  context.rect(left, top, width, barHeight);
  context.clip();
  context.fillStyle = colours[SiteColour.Card];
  context.fillRect(left, top, width, barHeight);
  context.fillStyle = colours[SiteColour.Red];
  for (let from = left - barHeight; from < left + width; from += step) {
    context.beginPath();
    context.moveTo(from, top + barHeight);
    context.lineTo(from + stripe, top + barHeight);
    context.lineTo(from + stripe + barHeight, top);
    context.lineTo(from + barHeight, top);
    context.fill();
  }
  context.restore();
  rect([left, top], width, barHeight, {width: 1.2});
};

/** The billboard on its posts, and the smaller board and the striped bar under it */
const drawSigns = (
  pencil: Pencil,
  {billboard, underBoard, groundY}: SiteLayout,
  {serif, mono}: SiteFonts,
) => {
  const {line, rect, text} = pencil;
  const {x: left, y: top, width, height, fontSize, letterSpacing} = billboard;
  for (const postX of [left + width * 0.2, left + width * 0.8]) {
    line([postX - 2, top + height], [postX - 2, groundY], {seed: postX});
    line([postX + 2, top + height], [postX + 2, groundY], {seed: postX + 1});
  }
  rect([left, top], width, height, {
    fill: SiteColour.Card,
    seed: 8,
    width: 1.5,
  });
  rect([left + 4, top + 4], width - 8, height - 8, {
    seed: 9,
    width: 0.8,
    opacity: 0.5,
    hasHalo: false,
  });
  text(
    SITE_WORDS.billboard,
    [left + width / 2, top + height / 2 + fontSize * 0.34],
    {
      font: `700 ${fontSize}px ${serif}`,
      colour: SiteColour.Red,
      letterSpacing,
    },
  );

  const {
    height: underHeight,
    fontSize: underFontSize,
    letterSpacing: underLetterSpacing,
    baseline,
    barAt,
  } = underBoard;
  const underLeft = left + 12;
  const underTop = top + height + 6;
  const underWidth = width - 24;
  rect([underLeft, underTop], underWidth, underHeight, {
    fill: SiteColour.Card,
    seed: 3,
  });
  text(
    SITE_WORDS.underBillboard,
    [underLeft + underWidth / 2, underTop + baseline],
    {
      font: `600 ${underFontSize}px ${mono}`,
      letterSpacing: underLetterSpacing,
    },
  );
  drawStripedBar(pencil, [underLeft, underTop + barAt], underWidth);
};

/** The crane far behind: its mast, its jib, and the weight at the jib's back end */
const drawCrane = ({line, path, rect}: Pencil, layout: SiteLayout) => {
  const {groundY} = layout;
  const {mastX, jibY, tipX, backX} = craneOf(layout);
  const brace = {...QUIET, width: 0.8, colour: SiteColour.Muted};
  for (let level = groundY; level > jibY + 12; level -= 12) {
    line([mastX - 4, level], [mastX + 4, level - 12], brace);
    line([mastX + 4, level], [mastX - 4, level - 12], brace);
  }
  line([mastX - 4, groundY], [mastX - 4, jibY], {seed: 1});
  line([mastX + 4, groundY], [mastX + 4, jibY], {seed: 2});
  line([backX, jibY], [tipX, jibY], {seed: 3, width: 1.5});
  line([backX, jibY - 6], [tipX, jibY - 6], {...SINGLE, seed: 4, width: 0.9});
  const braces = Math.abs(tipX - backX) / 10;
  for (let i = 0; i < braces; i++) {
    const [fromY, toY] = i % 2 ? [jibY, jibY - 6] : [jibY - 6, jibY];
    line(
      [mix(backX, tipX, i / braces), fromY],
      [mix(backX, tipX, (i + 1) / braces), toY],
      {...brace, width: 0.7},
    );
  }
  path(
    [
      [mix(mastX, tipX, 0.72), jibY - 6],
      [mastX, jibY - 22],
      [backX, jibY - 6],
    ],
    {...SINGLE, width: 0.9},
  );
  line([mastX, jibY], [mastX, jibY - 22]);
  rect([backX - 14, jibY], 14, 9, {fill: SiteColour.Wash});
  rect([mastX - 7, jibY + 2], 14, 13, {fill: SiteColour.Card});
};

/** The two leaning legs of the pile rig, its rails and its braces */
const drawRigFrame = ({line}: Pencil, layout: SiteLayout) => {
  const {groundY, rigX} = layout;
  const top = rigTopOf(layout);
  for (const side of [-1, 1]) {
    line([rigX + side * 40, groundY], [rigX + side * 3, top + 8], {
      width: 1.8,
      seed: side < 0 ? 1 : 2,
    });
    line([rigX + side * 11, groundY], [rigX + side * 11, top + 12], {
      width: 1,
      seed: side < 0 ? 3 : 4,
    });
  }
  line([rigX - 30, groundY - 44], [rigX + 30, groundY - 44], {
    width: 1.2,
    seed: 7,
  });
  line([rigX - 18, groundY - 102], [rigX + 18, groundY - 102], {
    width: 1.2,
    seed: 8,
  });
};

export const drawBackdrop = (
  pencil: Pencil,
  layout: SiteLayout,
  fonts: SiteFonts,
) => {
  const {atOpacity, line, path, rect} = pencil;
  const {groundY, scale, mixerX, heapX, foremanX, hasCrane} = layout;
  drawGround(pencil, layout, fonts);
  drawSigns(pencil, layout, fonts);
  if (hasCrane) atOpacity(CRANE_OPACITY, () => drawCrane(pencil, layout));
  // The mixer's frame
  line([mixerX - 12, groundY], [mixerX - 3, groundY - 17 * scale], {seed: 1});
  line([mixerX + 13, groundY], [mixerX + 4, groundY - 17 * scale], {seed: 2});
  // The heap by the pit
  path(
    [
      [heapX - 20, groundY],
      [heapX - 9, groundY - 11],
      [heapX, groundY - 16],
      [heapX + 8, groundY - 9],
      [heapX + 14, groundY],
    ],
    {fill: SiteColour.Wash, isClosed: true, seed: 2},
  );
  drawRigFrame(pencil, layout);
  // The foreman's crate
  const crateTop = groundY - CRATE_HEIGHT;
  rect([foremanX - 13, crateTop], 26, CRATE_HEIGHT, {fill: SiteColour.Card});
  line([foremanX - 13, groundY - 9], [foremanX + 13, groundY - 9], {
    ...SINGLE,
    width: 0.9,
  });
  line([foremanX - 5, crateTop], [foremanX - 5, groundY], {
    ...QUIET,
    width: 0.8,
  });
};
