/**
 * What the Spec-Bound Autonomy drawing's parts share: which of its two
 * frames is drawn, its gates, the moments of its play, and the pen it adds
 * to the sketch pen.
 */
import {playMoments} from './timeline';

/** The two ways the drawing is drawn */
export enum SceneKind {
  /** The drawing that plays: drawn on its first frame, with its animations (spec SBA-5, MO-8) */
  Playing = 'playing',
  /** The still frame shown under reduced motion: the moment the first round fails (spec SBA-6) */
  Still = 'still',
}

/** Whether a kind of drawing moves: only the playing one carries animations and signals */
export const isPlaying = (kind: SceneKind) => {
  switch (kind) {
    case SceneKind.Playing:
      return true;
    case SceneKind.Still:
      return false;
    default: {
      const unhandled: never = kind;
      throw new Error(`Unknown scene kind: ${String(unhandled)}`);
    }
  }
};

/** A gate: the kind of test it names, the spec item it checks, its row, and whether it fails the first round */
export interface Gate {
  name: string;
  specId: string;
  rowY: number;
  failsFirstRound: boolean;
}

/** The gates, from top to bottom; INT fails the first round (spec SBA-3, MO-8-2) */
export const GATES: readonly Gate[] = [
  {name: 'UNIT', specId: 'ID-1', rowY: 105, failsFirstRound: false},
  {name: 'COMP', specId: 'ID-2', rowY: 161, failsFirstRound: false},
  {name: 'INT', specId: 'ID-3', rowY: 217, failsFirstRound: true},
  {name: 'E2E', specId: 'ID-4', rowY: 273, failsFirstRound: false},
];

/** The moments of the play, and its length */
export const MOMENTS = playMoments(GATES.map(({rowY}) => rowY));

/** What this drawing adds to the sketch pen */
export const PEN = {
  /** The harness's inner boundary, dashed */
  boundary:
    'fill-none stroke-ink-soft stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:3_4]',
  /** SPEC, the stele's title: the drawing's largest and boldest word */
  specTitle: 'fill-ink font-mono text-[20px] font-extrabold tracking-[0.06em]',
  /** A spec item's ID, on the stele and in a gate */
  specId: 'fill-ink font-mono text-[8.5px] font-medium tracking-[0.04em]',
  /** A spec item's behaviour, under its ID */
  specText: 'fill-ink-soft font-sans text-[9.5px]',
  /** The red marks: the cross on a failing gate, its red lock's shackle, and the head of the way back */
  redMark: 'fill-none stroke-accent stroke-[1.2] [stroke-linecap:round]',
  /** A failing gate's lock body, outlined in red */
  redBox: 'fill-card stroke-accent stroke-[0.9]',
  /** The way back to the harness, dashed */
  redo: 'fill-none stroke-accent stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:2_3]',
  /** REDO, in bold red */
  redoLabel: 'fill-accent font-mono text-[9.5px] font-bold tracking-[0.08em]',
  /** The ring that lights the join or PROD for a moment */
  ring: 'fill-none stroke-accent stroke-[1.2]',
  /** A red signal, and the soft red glow around it */
  signal: 'fill-accent',
  signalGlow: 'fill-accent opacity-22',
  /** The ink signal that carries the spec, and its glow */
  inkSignal: 'fill-ink-soft',
  inkSignalGlow: 'fill-ink-soft opacity-20',
};
