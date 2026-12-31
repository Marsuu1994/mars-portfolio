/**
 * One time round of the pile rig: the hammer drives a pile into the ground in
 * six blows, then waits at the top while the next pile is carried in.
 */
import {easeIn, easeInOut, easeOut, mix, progress, wrap} from './siteMaths';

export const PILE_LENGTH = 66;
/** How far a pile's top stands above the ground: before its first blow, and after its last */
export const PILE_TOP = {first: 72, last: 6};

const BLOWS = 6;
const BLOW_SECONDS = 2;
const DRIVING_SECONDS = BLOWS * BLOW_SECONDS;
const CYCLE_SECONDS = 19;
/** When the hammer lands, in a blow's own seconds */
const LANDS_AT = 1.6;
const DRIVEN_BY_ONE_BLOW = PILE_LENGTH / BLOWS;
/** How high the hammer rises over the pile for a blow, and how far above the ground it waits */
const HAMMER_RISE = 46;
const HAMMER_WAITS = 124;

export interface RigState {
  /** Seconds into this time round */
  time: number;
  /** The heights of the pile's top and of the hammer's foot, above the ground */
  pileTop: number;
  hammer: number;
  /** How far the crew has pulled the rope, from 0 to 1 */
  pull: number;
  /** Whether the crew holds the rope tight */
  isRopeTight: boolean;
  /** Seconds since the last blow, below 0 before it lands */
  sinceBlow: number;
  /** Which blow it is, counted from 0 */
  blow: number;
}

/** Where the pile, the hammer and the rope are at `clock` seconds. */
export const rigAt = (clock: number): RigState => {
  const time = wrap(clock, CYCLE_SECONDS);
  if (time < DRIVING_SECONDS) {
    const blow = Math.floor(time / BLOW_SECONDS);
    const inBlow = time - blow * BLOW_SECONDS;
    const pull =
      easeInOut(progress(inBlow, 0.1, 1.32)) -
      easeIn(progress(inBlow, 1.44, LANDS_AT));
    const driven = blow + easeOut(progress(inBlow, LANDS_AT, 1.68));
    const pileTop = PILE_TOP.first - driven * DRIVEN_BY_ONE_BLOW;
    return {
      time,
      pileTop,
      hammer: pileTop + HAMMER_RISE * pull,
      pull,
      isRopeTight: inBlow < 1.44,
      sinceBlow: inBlow - LANDS_AT,
      blow,
    };
  }
  const raised = easeInOut(progress(time, 12.1, 13.5));
  const lowered = easeInOut(progress(time, 17.5, 18.7));
  // The last blow's sparks and dust are still in the air
  const sinceLastBlow = time - (DRIVING_SECONDS - BLOW_SECONDS + LANDS_AT);
  return {
    time,
    pileTop: PILE_TOP.last,
    hammer:
      time < 15
        ? mix(PILE_TOP.last, HAMMER_WAITS, raised)
        : mix(HAMMER_WAITS, PILE_TOP.first, lowered),
    pull: raised - lowered,
    isRopeTight: true,
    sinceBlow: sinceLastBlow < 0.8 ? sinceLastBlow : -1,
    blow: BLOWS,
  };
};

interface Shuttle {
  /** Where it loads and where it tips out */
  from: number;
  to: number;
  /** Its speed there, loaded, and back, empty */
  loadedSpeed: number;
  emptySpeed: number;
}

export enum ShuttleStage {
  Going = 'going',
  Tipping = 'tipping',
  Returning = 'returning',
  Loading = 'loading',
}

const TIPPING_SECONDS = 0.9;
const LOADING_SECONDS = 1;

/** Where a barrow is as it goes there and back, over and over: its stage, its spot, and how far through the stage it is. */
export const shuttleAt = (
  clock: number,
  {from, to, loadedSpeed, emptySpeed}: Shuttle,
) => {
  const way = Math.abs(to - from);
  const goingSeconds = way / loadedSpeed;
  const returningSeconds = way / emptySpeed;
  const stages = [
    [ShuttleStage.Going, goingSeconds],
    [ShuttleStage.Tipping, TIPPING_SECONDS],
    [ShuttleStage.Returning, returningSeconds],
    [ShuttleStage.Loading, LOADING_SECONDS],
  ] as const;
  const round = stages.reduce((sum, [, seconds]) => sum + seconds, 0);
  let left = wrap(clock, round);
  for (const [stage, seconds] of stages) {
    if (left < seconds) return {stage, share: left / seconds, way};
    left -= seconds;
  }
  return {stage: ShuttleStage.Loading, share: 1, way};
};
