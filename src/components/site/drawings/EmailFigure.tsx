import {AFTER_LABEL, BEFORE_LABEL} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {
  HeadDirection,
  PEN,
  drawBox,
  drawDownArrow,
  drawHead,
  drawLines,
  drawPath,
  drawRect,
  drawRightArrow,
  drawShifted,
  drawText,
  FIGURE_CANVAS,
  PHONE_FIGURE_WIDTH,
  PHONE_MIDDLE,
  type Caption,
} from './common/figurePen';

/** Email V2 Migration: an email flow across repos with no owner, gathered into one path and one schema */
const EMAIL_FIGURE = {
  scattered: [
    'Download service',
    'Partner service',
    'Monolith (retiring)',
    'Email code · repo A',
    'repo B',
    'repo C',
    'Third-party mailer',
  ],
  noOwner: 'owner?',
  beforeCaption: [
    'Three teams, several repos,',
    'one retiring monolith.',
  ] as Caption,
  path: [
    'A download request',
    'Download service',
    'One message, one schema',
    'Email service',
  ],
  addEmailTitle: 'To add an email',
  addEmailSteps: ['1  Configure it.', '2  Write its business logic.'],
  afterCaption: 'A new email became configuration.',
} as const;

/** Where each scattered service or repo sits in the Before, in the order the content names them */
const SCATTERED_AT = [
  [30, 52],
  [176, 40],
  [100, 120],
  [24, 196],
  [168, 176],
  [204, 238],
  [70, 270],
] as const;
/** How wide a scattered box is for each letter of its label, and its padding */
const WIDTH_PER_LETTER = 6.2;
const BOX_PADDING = 18;

/** The tangled lines between them */
const TANGLE = [
  'M90 78C120 140 60 150 130 120',
  'M220 66C260 120 140 110 170 120',
  'M150 146C120 190 60 170 70 196',
  'M190 146C230 160 210 170 200 176',
  'M120 222C180 250 150 200 230 238',
  'M80 222C40 250 120 250 110 270',
  'M240 264C230 290 200 280 190 283',
  'M240 66C290 140 260 220 250 238',
];

/** Where each step of the After's path starts, top to bottom */
const PATH_YS = [40, 84, 128, 172];

const {
  scattered,
  noOwner,
  beforeCaption,
  path,
  addEmailTitle,
  addEmailSteps,
  afterCaption,
} = EMAIL_FIGURE;

/** The middle of the Before's tangle, on which its words are centred on a phone */
const TANGLE_MIDDLE = 166;
/** The middle of the After's path, on which its parts and words are centred on a phone */
const PATH_MIDDLE = 482;
/** The box of what a new email takes: its width, and its left on desktop */
const ADD_EMAIL_WIDTH = 236;
const ADD_EMAIL_LEFT = 384;
/** How far the box's words sit in from its left */
const ADD_EMAIL_INSET = 14;

/** Before: services and repos scattered and tangled, with no owner; on a phone, its words centred under them. */
const drawBefore = (isNarrow: boolean) => (
  <>
    {isNarrow
      ? drawText(TANGLE_MIDDLE, 26, BEFORE_LABEL, PEN.tag, 'middle')
      : drawText(24, 26, BEFORE_LABEL, PEN.tag)}
    {TANGLE.map(pathData => (
      <path key={pathData} className={PEN.mess} d={pathData} />
    ))}
    {scattered.map((label, index) => {
      const [left, top] = SCATTERED_AT[index];
      return (
        <g key={label}>
          {drawBox(
            left,
            top,
            label.length * WIDTH_PER_LETTER + BOX_PADDING,
            26,
            label,
            PEN.quietBox,
          )}
        </g>
      );
    })}
    {drawText(268, 106, noOwner, PEN.question)}
    {drawText(30, 174, noOwner, PEN.question)}
    {isNarrow
      ? drawLines(TANGLE_MIDDLE, 326, beforeCaption, PEN.caption, 16, 'middle')
      : drawText(24, 330, beforeCaption.join(' '), PEN.caption)}
  </>
);

/** After: one path, and what a new email takes; on a phone, the box and the words centred under the path. */
const drawAfter = (isNarrow: boolean) => {
  const addEmailLeft = isNarrow
    ? PATH_MIDDLE - ADD_EMAIL_WIDTH / 2
    : ADD_EMAIL_LEFT;
  const wordsLeft = addEmailLeft + ADD_EMAIL_INSET;
  return (
    <>
      {isNarrow
        ? drawText(PATH_MIDDLE, 26, AFTER_LABEL, PEN.tag, 'middle')
        : drawText(384, 26, AFTER_LABEL, PEN.tag)}
      {path.map((label, index) => {
        const top = PATH_YS[index];
        const isLast = index === path.length - 1;
        return (
          <g key={label}>
            {drawBox(384, top, 196, 28, label)}
            {!isLast &&
              drawPath(`M${PATH_MIDDLE} ${top + 29}V${top + 43}`, PEN.way)}
            {!isLast && drawHead(PATH_MIDDLE, top + 43, HeadDirection.Down)}
          </g>
        );
      })}
      {drawRect(addEmailLeft, 222, ADD_EMAIL_WIDTH, 80, PEN.box)}
      {drawText(wordsLeft, 244, addEmailTitle, PEN.heading)}
      {drawLines(wordsLeft, 266, addEmailSteps, PEN.word, 20)}
      {isNarrow
        ? drawText(PATH_MIDDLE, 330, afterCaption, PEN.caption, 'middle')
        : drawText(384, 330, afterCaption, PEN.caption)}
    </>
  );
};

/** The Systems case's complexity figure: the Email V2 Migration, before and after. */
export const EmailFigure = ({label}: DrawingProps) => (
  <DrawingFrame
    label={label}
    {...FIGURE_CANVAS}
    phone={{
      width: PHONE_FIGURE_WIDTH,
      height: 704,
      content: (
        <>
          {drawShifted(PHONE_MIDDLE - TANGLE_MIDDLE, 0, drawBefore(true))}
          {drawDownArrow(350, 372)}
          {drawShifted(PHONE_MIDDLE - PATH_MIDDLE, 368, drawAfter(true))}
        </>
      ),
    }}
  >
    <>
      {drawBefore(false)}
      {drawRightArrow(318, 356)}
      {drawAfter(false)}
    </>
  </DrawingFrame>
);
