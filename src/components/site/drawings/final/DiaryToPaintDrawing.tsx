import {getImageProps} from 'next/image';
import {classNames} from '@/components/ui/classNames';
import {
  drawPath,
  drawRect,
  drawRightArrow,
  drawScribble,
} from '../common/projectPen';
import {SKETCH} from '../common/sketchStyles';
import {CASE_DRAWING_CANVAS, DIARY_PAINTING} from '../constants';
import {DrawingFrame} from '../DrawingFrame';
import type {DrawingProps} from '../drawingProps';
import {diaryItalicFont, keywordFont} from './diaryToPaintFonts';

/** What this drawing adds to the sketch pen */
const PEN = {
  /** The date on the diary's first line: a quiet italic */
  date: classNames(
    diaryItalicFont.className,
    'fill-ink-muted text-[10px] italic',
  ),
  /** A keyword, in the diary's own Chinese */
  keyword: classNames(
    keywordFont.className,
    'fill-ink text-[10px] font-medium',
  ),
  /** A keyword's translation: larger than the keyword, and paler */
  translation: classNames(
    diaryItalicFont.className,
    'fill-ink-soft text-[9px] italic',
  ),
  /** The painting's hairline edge */
  edge: 'fill-none stroke-ink-faint stroke-1',
  /** A rod the painting hangs between, like a hanging scroll's */
  rod: 'fill-none stroke-ink-soft stroke-2 [stroke-linecap:round]',
};

/** The diary page: its box, and the margin line down its left side */
const PAGE = {left: 40, top: 36, width: 150, height: 262};
const MARGIN_X = 51;

/** The date, on the page's first line */
const DATE = {text: 'Oct 10 2026', left: 60, baseline: 86};

/** A line of scribble: where it starts, its height and its length in bumps */
interface Scribble {
  left: number;
  y: number;
  bumps: number;
}

/** The scribbled lines, top to bottom, beside the keywords on theirs */
const SCRIBBLES: readonly Scribble[] = [
  {left: 60, y: 77, bumps: 12},
  {left: 60, y: 94, bumps: 11},
  {left: 60, y: 111, bumps: 1},
  {left: 160, y: 111, bumps: 2},
  {left: 60, y: 145, bumps: 11},
  {left: 60, y: 162, bumps: 10},
  {left: 60, y: 179, bumps: 2},
  {left: 130, y: 179, bumps: 5},
  {left: 60, y: 213, bumps: 10},
  {left: 60, y: 230, bumps: 12},
  {left: 130, y: 247, bumps: 5},
  {left: 60, y: 281, bumps: 5},
];

/** A keyword left readable, and its translation on the line under it */
interface Keyword {
  keyword: string;
  translation: string;
  /** Where the keyword and its translation start */
  left: number;
  /** The height of the keyword's line */
  lineY: number;
}

/** How far below its line a keyword's baseline sits, and its translation's */
const KEYWORD_DROP = 4;
const TRANSLATION_DROP = 16;

/** The three keywords, in the order they come in the diary */
const KEYWORDS: readonly Keyword[] = [
  {
    keyword: '伸出触角向外求',
    translation: 'reach outward',
    left: 80,
    lineY: 111,
  },
  {keyword: '抱抱你', translation: 'a hug for you', left: 80, lineY: 179},
  {
    keyword: '一件件的去做',
    translation: 'do one thing at a time',
    left: 60,
    lineY: 247,
  },
];

/** The arrow from the diary page to the painting */
const ARROW = {fromX: 204, y: 167, toX: 240};

/** The painting: its top left corner and its height, its width following from the image's shape */
const PAINTING = {left: 264, top: 38, height: 256};
const PAINTING_WIDTH =
  (PAINTING.height * DIARY_PAINTING.width) / DIARY_PAINTING.height;

/** The rods: how far each reaches past the painting's sides, and their heights */
const ROD_OVERHANG = 7;
const ROD_YS = [36, 296];

/**
 * The painting's image, through Next's image optimizer, sized for the widest
 * it shows at a 2x screen. An SVG image takes one address, so it takes the
 * larger of the two Next offers.
 */
const {
  props: {src: paintingSrc},
} = getImageProps({
  src: DIARY_PAINTING.src,
  alt: '',
  width: DIARY_PAINTING.shownWidth,
  height: Math.round(
    (DIARY_PAINTING.shownWidth * DIARY_PAINTING.height) / DIARY_PAINTING.width,
  ),
});

/**
 * Diary to Paint's picture: a page of Mars's diary, scribbled over but for
 * its date and three keywords with their translations, an arrow, and the
 * painting an image model made from it, hung between two rods. Everything
 * but the painting follows the theme; the painting keeps its own colours.
 */
export const DiaryToPaintDrawing = ({label}: DrawingProps) => {
  const renderKeyword = ({keyword, translation, left, lineY}: Keyword) => (
    <g key={keyword}>
      <text className={PEN.keyword} x={left} y={lineY + KEYWORD_DROP}>
        {keyword}
      </text>
      <text className={PEN.translation} x={left} y={lineY + TRANSLATION_DROP}>
        {translation}
      </text>
    </g>
  );

  const renderPainting = () => {
    const {left, top, height} = PAINTING;
    const rodLeft = left - ROD_OVERHANG;
    const rodRight = left + PAINTING_WIDTH + ROD_OVERHANG;
    return (
      <>
        <image
          className="[[data-theme=ink]_&]:brightness-75"
          href={paintingSrc}
          x={left}
          y={top}
          width={PAINTING_WIDTH}
          height={height}
        />
        <rect
          className={PEN.edge}
          x={left}
          y={top}
          width={PAINTING_WIDTH}
          height={height}
        />
        {ROD_YS.map(rodY => (
          <path
            key={rodY}
            className={PEN.rod}
            d={`M${rodLeft} ${rodY}H${rodRight.toFixed(1)}`}
          />
        ))}
      </>
    );
  };

  const {left, top, width, height} = PAGE;
  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      <desc>hidden</desc>
      {drawRect(left, top, width, height, SKETCH.box)}
      {drawPath(`M${MARGIN_X} ${top}V${top + height}`, SKETCH.quietLine)}
      <text
        className={PEN.date}
        x={DATE.left}
        y={DATE.baseline}
        transform="translate(2 0)"
      >
        {DATE.text}
      </text>
      {SCRIBBLES.map(({left: scribbleLeft, y, bumps}) => (
        <g key={`${scribbleLeft} ${y}`}>
          {drawScribble(scribbleLeft, y, bumps)}
        </g>
      ))}
      {KEYWORDS.map(renderKeyword)}
      {drawPath(`M${ARROW.fromX} ${ARROW.y}H${ARROW.toX}`)}
      {drawPath(`M${ARROW.fromX + 6} ${ARROW.y - 4}L${ARROW.fromX} ${ARROW.y}L${ARROW.fromX + 6} ${ARROW.y + 4}`)}
      {renderPainting()}
    </DrawingFrame>
  );
};
