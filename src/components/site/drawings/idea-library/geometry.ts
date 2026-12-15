/**
 * Where the Ideas Library drawing's parts sit on the case drawing canvas,
 * 444 by 333: the left column of the inbox, the desk, me and my search box,
 * on one centre line, and the bookcase on the right, its top level with the
 * inbox's and its bottom with my circle's.
 */
import {type Cubic, pathOf} from '../common/movingDrawing';
import {CASE_DRAWING_CANVAS} from '../constants';

/** The left column's centre line */
export const COLUMN_X = 72;
/** The same room above the drawing's top word and below its search box */
export const PADDING = 24;

/** Me: my circle's centre and radius */
export const ME = {x: COLUMN_X, y: 258, radius: 26};
/** Where the idea pops up, over my head */
export const SPARK = {x: COLUMN_X, y: 210};

/** The bookcase: its sides, its top, its middle shelf and its bottom */
export const CASE = {
  left: 176,
  right: 416,
  top: PADDING + 16,
  middle: 162,
  bottom: ME.y + ME.radius,
};
/** Where IDEAS LIBRARY sits, over the bookcase's top left corner */
export const CASE_LABEL_Y = CASE.top - 8;
/** Where a shelf's first book stands, and the room between two */
const SHELF_LEFT = CASE.left + 6;
const BOOK_GAP = 3;

/** A shelf of books standing side by side */
export interface Shelf {
  /** Where the books stand */
  bottom: number;
  /** Each book's width, left to right */
  widths: readonly number[];
  /** The books' heights, repeating along the shelf */
  heights: readonly number[];
  /** The place the idea is filed into, if any */
  gap?: number;
}

export const SHELVES: readonly Shelf[] = [
  {
    bottom: CASE.middle,
    widths: [14, 12, 16, 12, 10, 14, 12, 16, 14, 11, 15, 12, 14, 10],
    heights: [75, 86, 68, 91, 81, 73, 88, 78],
    gap: 8,
  },
  {
    bottom: CASE.bottom,
    widths: [12, 16, 10, 14, 13, 15, 11, 16, 12, 14, 10, 13, 16, 12],
    heights: [83, 70, 91, 78, 86, 68, 81],
  },
];

/** Where the book at `index` on a shelf starts */
export const bookLeft = (widths: readonly number[], index: number) =>
  SHELF_LEFT +
  widths.slice(0, index).reduce((sum, width) => sum + width, 0) +
  index * BOOK_GAP;

/** The gap on the upper shelf, and the spine filed into it */
export const SPINE = {
  left: bookLeft(SHELVES[0].widths, SHELVES[0].gap!),
  top: CASE.middle - 84,
  width: 14,
  height: 84,
};

/** The red dashed outline that lights round the spine once it is found: how far it stands off the spine */
export const FOUND_OUTLINE = {side: 3, above: 10, below: 3, radius: 2};

/** The inbox: an open tray, wider at its mouth, its top level with the bookcase's */
export const INBOX = {
  x: COLUMN_X,
  top: CASE.top,
  bottom: CASE.top + 22,
  mouthHalfWidth: 40,
  baseHalfWidth: 32,
};
/** The tray's front, wider at its top */
export const INBOX_FRONT = `M${INBOX.x - INBOX.mouthHalfWidth} ${INBOX.top}L${INBOX.x - INBOX.baseHalfWidth} ${INBOX.bottom}H${INBOX.x + INBOX.baseHalfWidth}L${INBOX.x + INBOX.mouthHalfWidth} ${INBOX.top}Z`;
/** The tray's back edge, a faint line just behind its mouth */
export const INBOX_BACK = `M${INBOX.x - INBOX.mouthHalfWidth + 4} ${INBOX.top - 3}H${INBOX.x + INBOX.mouthHalfWidth - 4}`;
/** Where INBOX sits, under the tray */
export const INBOX_LABEL_Y = INBOX.bottom + 16;

/** The search box under me: its box, its magnifier and its words */
export const SEARCH = {
  left: COLUMN_X - 52,
  top: CASE_DRAWING_CANVAS.height - PADDING - 20,
  width: 104,
  height: 20,
};

/** The card's face, drawn about its middle at its full size */
export const CARD = {width: 100, height: 64};

/** The card's red tag, on its top edge, and its number, written on it, about its middle */
export const CARD_TAG = {x: 26, y: -38, width: 14, height: 6};
export const CARD_NUMBER = 'NO. 043';
export const CARD_NUMBER_PLACE = {x: -38, y: -14};
/** The window the number shows through as Claude writes it, about the card's middle */
export const CARD_NUMBER_WINDOW = {x: -40, y: -26, width: 60, height: 16};
/** What the card's own drawing covers, about its middle, its tag included */
export const CARD_VIEW = {x: -52, y: -40, width: 104, height: 74};

/** Where the card's middle is at each place it stops */
export const CARD_PLACES = {
  /** In the tray, its lower part behind the tray's front */
  inTray: {x: INBOX.x, y: INBOX.top + 4},
  /** Just out of the tray */
  out: {x: INBOX.x, y: INBOX.top - 14},
  /** On the desk, halfway between INBOX and my circle */
  desk: {
    x: COLUMN_X,
    y: Math.round((INBOX_LABEL_Y + ME.y - ME.radius) / 2),
  },
  /** Filed, as a spine in the gap */
  spine: {x: SPINE.left + SPINE.width / 2, y: CASE.middle - SPINE.height / 2},
  /** Pulled out of the gap, at a slant */
  pulled: {x: 296, y: CASE.middle - 66},
};
/** How far the pulled-out card leans, in degrees */
export const PULLED_TILT = -6;

/** Claude's icon: its side, and where it sits by the desk and by the spine */
export const CLAUDE_SIZE = 20;
export const CLAUDE_AT_DESK = {
  x: CARD_PLACES.desk.x + 56,
  y: CARD_PLACES.desk.y - 20,
};
export const CLAUDE_AT_SPINE = {
  x: CARD_PLACES.spine.x + 4,
  y: SPINE.top - 26,
};

/** The way back from the pulled-out card to me */
export const WAY_BACK_CURVE: readonly Cubic[] = [
  [
    {x: CARD_PLACES.pulled.x - 48, y: CARD_PLACES.pulled.y + 14},
    {x: 190, y: CARD_PLACES.pulled.y + 60},
    {x: 130, y: 200},
    {x: ME.x + 22, y: ME.y - 20},
  ],
];
export const WAY_BACK = pathOf(WAY_BACK_CURVE);

/** Where the plane's flight turns, high on the right, between the idea and the inbox */
const FLIGHT_TURN = {x: 128, y: 64};
const FLIGHT_TURN_CONTROL = {x: 150, y: 120};
/** The plane's flight, from the idea over my head up into the inbox: two smooth curves */
export const FLIGHT_CURVE: readonly Cubic[] = [
  [SPARK, {x: 130, y: 206}, FLIGHT_TURN_CONTROL, FLIGHT_TURN],
  [
    FLIGHT_TURN,
    // The first curve's control, mirrored through the turn, so the flight runs on smoothly
    {
      x: 2 * FLIGHT_TURN.x - FLIGHT_TURN_CONTROL.x,
      y: 2 * FLIGHT_TURN.y - FLIGHT_TURN_CONTROL.y,
    },
    {x: 84, y: INBOX.top - 22},
    {x: INBOX.x, y: INBOX.top - 6},
  ],
];
