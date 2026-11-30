import {Beat, frameInBeat} from '../timeline';

/**
 * The chat in beat 3, shown the same on the laptop and the phone. Until the
 * owner's recording comes in, every line is a bracketed stand-in: the real
 * lines are his chat translated into English, with personal details and
 * waiting time taken out. The tool calls are Mars Workbench's MCP tools.
 */

export enum Speaker {
  Owner = 'owner',
  Claude = 'claude',
  Tool = 'tool',
}

export interface ChatLine {
  /** The frame the line appears on. */
  frame: number;
  speaker: Speaker;
  text: string;
  /** Claude's proposed week, drawn under the text as a small plan card. */
  showsPlan?: boolean;
}

const line = (
  seconds: number,
  speaker: Speaker,
  text: string,
  showsPlan = false,
): ChatLine => ({
  frame: frameInBeat(Beat.PlanWithClaude, seconds),
  speaker,
  text,
  showsPlan,
});

export const TRANSCRIPT: ChatLine[] = [
  line(0.6, Speaker.Owner, '[The owner’s opening message, from the recording]'),
  line(
    2.4,
    Speaker.Tool,
    'Mars Workbench · get_planning_guide_before_everything',
  ),
  line(2.9, Speaker.Tool, 'Mars Workbench · get_planning_context'),
  line(
    3.8,
    Speaker.Claude,
    '[Claude’s recap of last week, from the recording]',
  ),
  line(7, Speaker.Owner, '[What this week is for, from the recording]'),
  line(
    9.2,
    Speaker.Claude,
    '[Claude’s proposed week, from the recording]',
    true,
  ),
  line(13.6, Speaker.Owner, '[The owner’s go-ahead, from the recording]'),
  line(15.4, Speaker.Tool, 'Mars Workbench · create_plan'),
  line(16.6, Speaker.Claude, '[Claude’s note that the plan is on the board]'),
];
