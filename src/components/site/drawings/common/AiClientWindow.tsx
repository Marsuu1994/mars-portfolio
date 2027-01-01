import {AiClientIcons} from './AiClientIcons';
import {DRAWING_PEN} from './drawingPen';
import {firmPen} from './firmLine';
import {Shape} from './Shape';

/** What the chat window adds to the drawing pen */
const PEN = {
  /** My message in the chat: a wash bubble, and its line of text */
  myBubble: 'fill-wash stroke-none',
  myText:
    'fill-none stroke-ink-muted stroke-[1.6] [stroke-linecap:round] opacity-60',
  /** The AI's answer in the chat: an outlined bubble */
  aiBubble: firmPen('fill-card stroke-line', 0.8, '[stroke-linejoin:round]'),
};

/** The window's size */
export const AI_CLIENT_WINDOW = {width: 64, height: 66} as const;
/** Where its title bar ends, and the icons on it */
const TITLE_BAR_HEIGHT = 15;
const ICONS = {left: 4, top: 3, size: 9, gap: 2};

interface AiClientWindowProps {
  /** The window's top left corner */
  left: number;
  top: number;
}

/**
 * My AI client: a chat window that could be Claude, ChatGPT or Gemini, with
 * my message on the right and the AI's answer on the left.
 */
export const AiClientWindow = ({left, top}: AiClientWindowProps) => (
  <g transform={`translate(${left} ${top})`}>
    <Shape as="rect" pen={DRAWING_PEN.fineBox} {...AI_CLIENT_WINDOW} rx={6} />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d={`M0 ${TITLE_BAR_HEIGHT}H${AI_CLIENT_WINDOW.width}`}
    />
    <AiClientIcons {...ICONS} />
    <path
      className={PEN.myBubble}
      d="M30 21H55Q59 21 59 25V30Q59 34 55 34H53L58 38L48 34H30Q26 34 26 30V25Q26 21 30 21Z"
    />
    <path className={PEN.myText} d="M31 27.5H44.1" />
    <Shape
      as="path"
      pen={PEN.aiBubble}
      d="M9 40H41Q45 40 45 44V54Q45 58 41 58H16L6 62L11 58H9Q5 58 5 54V44Q5 40 9 40Z"
    />
    <path className={DRAWING_PEN.quietText} d="M10 46.5H40" />
    <path className={DRAWING_PEN.quietText} d="M10 51.5H28" />
  </g>
);
