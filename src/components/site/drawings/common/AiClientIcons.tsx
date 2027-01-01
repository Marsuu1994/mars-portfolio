import {ChatGptIcon} from './ChatGptIcon';
import {ClaudeIcon} from './ClaudeIcon';
import {GeminiIcon} from './GeminiIcon';

interface AiClientIconsProps {
  /** The first icon's top left corner */
  left: number;
  top: number;
  /** Each icon's side */
  size: number;
  /** The space between two icons */
  gap: number;
}

/** The AI clients the app works with, side by side: Claude, ChatGPT and Gemini. */
export const AiClientIcons = ({left, top, size, gap}: AiClientIconsProps) => (
  <>
    <ClaudeIcon left={left} top={top} size={size} />
    <ChatGptIcon left={left + size + gap} top={top} size={size} />
    <GeminiIcon left={left + 2 * (size + gap)} top={top} size={size} />
  </>
);
