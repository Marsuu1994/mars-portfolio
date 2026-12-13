// Spec: design/specs/drawings/spec-bound-autonomy-drawing.md
// Spec: design/specs/product-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {CutEdge} from '../../../../../../test/component/demoVideo';
import {
  comeBackToWindow,
  leaveWindow,
  nextFrames,
  pageIsInk,
  renderHomePage,
  resolveColour,
  seal,
  sectionOf,
} from '../../../../../../test/component/homePage';
import {
  expectPosition,
  nextArrow,
  previousArrow,
  wait,
} from '../../../../../../test/component/productSection';
import {
  ENGINEERING,
  FILM_STEP,
  type FilmFrame,
  centreXOf,
  centreYOf,
  drawingBox,
  expectPaused,
  expectPlaying,
  filmDrawing,
  holdAt,
  isDrawn,
  isRunning,
  letPlay,
  momentNow,
  playTime,
  playingSvg,
  shapeBy,
  shareInWindow,
  showShareOfDrawing,
  steleBox,
  stillSvg,
  textIn,
} from '../../../../../../test/component/specBoundAutonomy';

const [, WORKBENCH] = SECTIONS;

/** The gates, from top to bottom, each with the spec item it checks, as the spec writes them (SBA-3) */
const GATE_ITEMS = [
  ['UNIT', 'ID-1'],
  ['COMP', 'ID-2'],
  ['INT', 'ID-3'],
  ['E2E', 'ID-4'],
];
const GATE_NAMES = GATE_ITEMS.map(([name]) => name);
const PASSING = ['UNIT', 'COMP', 'E2E'];
const FAILING = 'INT';

/** Long enough for a drawing that was going to start to have started */
const SETTLE_MS = 600;
/** How long the film runs: past the end of its first loop, about 14 seconds in (MO-2) */
const FILM_LENGTH = 17.5;

/** The drawing's red, the page's accent */
const red = () => resolveColour('var(--accent)');

/** Whether a point is inside a box */
const isInside = ({x, y}: {x: number; y: number}, box: DOMRect) =>
  x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

/** Where a gate's test stands in a frame, by its lock: untested, passed or failed (SBA-3) */
const lockWord = ({locks}: FilmFrame, name: string) => locks[name].state;

/** The first frame at or after `from` where `test` holds */
const firstFrame = (
  frames: readonly FilmFrame[],
  test: (frame: FilmFrame) => boolean,
  from = 0,
) => frames.find(frame => frame.at >= from - 1e-9 && test(frame));

/** The stretches of time where `test` holds, as [start, end] */
const stretches = (
  frames: readonly FilmFrame[],
  test: (frame: FilmFrame) => boolean,
) => {
  const found: [number, number][] = [];
  for (const frame of frames) {
    const last = found[found.length - 1];
    if (!test(frame)) continue;
    if (last && Math.abs(last[1] + FILM_STEP - frame.at) < 1e-6) {
      last[1] = frame.at;
    } else {
      found.push([frame.at, frame.at]);
    }
  }
  return found;
};

/** Where one signal is, frame by frame, from `from` to `to` */
const trackOf = (
  frames: readonly FilmFrame[],
  index: number,
  from: number,
  to: number,
) =>
  frames
    .filter(({at}) => at >= from - 1e-9 && at <= to + 1e-9)
    .map(({at, signals}) => ({
      at,
      signal: signals.find(signal => signal.index === index),
    }));

/** The build's signals in a frame: every signal but the spec's */
const buildSignals = ({signals}: FilmFrame) =>
  signals.filter(signal => signal.build);

describe('the Spec-Bound Autonomy drawing', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('spec-bound-autonomy-drawing:SBA-1 spec-bound-autonomy-drawing:SBA-2 spec-bound-autonomy-drawing:SBA-2-1 spec-bound-autonomy-drawing:SBA-2-2 spec-bound-autonomy-drawing:SBA-2-3 spec-bound-autonomy-drawing:SBA-2-4 the drawing lays out my figure over the stele, the harness halfway to the four gates, the join and PROD on the harness level; SPEC is its largest, boldest word over ID-1 to ID-4; the gates read UNIT ID-1 to E2E ID-4 from top to bottom, each in the middle of its line with its lock at its right end; REDO is bold on the way back; WRITE, HARNESS, TESTS, & and PROD label their parts', () => {
      const svg = playingSvg();
      const texts = Array.from(svg.querySelectorAll('text'));

      // SBA-1: from left to right
      const spec = textIn(svg, 'SPEC');
      const specBox = drawingBox(spec);
      const stele = steleBox(svg);
      const figure = drawingBox(svg.querySelector('circle')!);
      const harness = drawingBox(shapeBy(svg, 'HARNESS'));
      const gates = GATE_NAMES.map(name => drawingBox(shapeBy(svg, name)));
      const join = drawingBox(shapeBy(svg, '&'));
      const prod = drawingBox(shapeBy(svg, 'PROD'));
      // My figure stands over the stele
      expect(figure.bottom).toBeLessThan(stele.top);
      expect(centreXOf(figure)).toBeGreaterThan(stele.left);
      expect(centreXOf(figure)).toBeLessThan(stele.right);
      expect(stele.right).toBeLessThan(harness.left);
      for (const gate of gates) {
        expect(harness.right).toBeLessThan(gate.left);
        expect(gate.right).toBeLessThan(join.left);
        // One column
        expect(gate.left).toBeCloseTo(gates[0].left, 1);
        expect(gate.right).toBeCloseTo(gates[0].right, 1);
      }
      expect(join.right).toBeLessThan(prod.left);
      // The harness, the join and PROD on one level line
      expect(centreYOf(join)).toBeCloseTo(centreYOf(harness), 1);
      expect(centreYOf(prod)).toBeCloseTo(centreYOf(harness), 1);
      // The harness halfway between the stele and the gates
      expect(harness.left - stele.right).toBeCloseTo(
        gates[0].left - harness.right,
        0,
      );

      // SBA-2-1: SPEC is the largest and boldest word
      const sizeOf = (text: Element) =>
        parseFloat(getComputedStyle(text).fontSize);
      const weightOf = (text: Element) =>
        Number(getComputedStyle(text).fontWeight);
      for (const text of texts.filter(other => other !== spec)) {
        expect(sizeOf(spec)).toBeGreaterThan(sizeOf(text));
        expect(weightOf(spec)).toBeGreaterThan(weightOf(text));
      }
      // Under it on the stele, from top to bottom
      const onStele = texts
        .filter(text => {
          const box = drawingBox(text);
          return (
            text !== spec &&
            box.left > stele.left &&
            box.right < stele.right &&
            box.top > specBox.bottom
          );
        })
        .sort((above, below) => drawingBox(above).top - drawingBox(below).top);
      const words = onStele.map(text => text.textContent);
      expect(words).toEqual([
        'ID-1',
        'Tap a card to',
        'mark it done',
        'ID-2',
        'A done card flies',
        'into today’s ring',
        'ID-3',
        'ID-4',
      ]);
      // SBA-2-1: each item reads as one line of text under its ID
      expect(words.slice(1, 3).join(' ')).toBe('Tap a card to mark it done');
      expect(words.slice(4, 6).join(' ')).toBe(
        'A done card flies into today’s ring',
      );
      // SBA-2-1: ID-3 and ID-4 have only lines standing in for their text
      const [id3, id4] = [onStele[6], onStele[7]].map(drawingBox);
      const linesBetween = (top: number, bottom: number) =>
        Array.from(svg.querySelectorAll('path'))
          .map(path => drawingBox(path))
          .filter(
            box =>
              box.top > top &&
              box.bottom < bottom &&
              box.left > stele.left &&
              box.right < stele.right,
          );
      expect(linesBetween(id3.bottom, id4.top).length).toBeGreaterThan(0);
      expect(linesBetween(id4.bottom, stele.bottom).length).toBeGreaterThan(0);

      // SBA-2-2: the gates from top to bottom, in that order
      gates.slice(1).forEach((gate, gateIndex) => {
        expect(centreYOf(gate)).toBeGreaterThan(centreYOf(gates[gateIndex]));
      });
      // each names its test and the spec item it checks
      const paths = Array.from(svg.querySelectorAll('path'));
      gates.forEach((gate, gateIndex) => {
        const inGate = texts
          .filter(text => {
            const box = drawingBox(text);
            return box.left >= gate.left && box.right <= gate.right;
          })
          .filter(text => {
            const box = drawingBox(text);
            return box.top >= gate.top && box.bottom <= gate.bottom;
          })
          .sort(
            (left, right) => drawingBox(left).left - drawingBox(right).left,
          );
        expect(inGate.map(text => text.textContent)).toEqual(
          GATE_ITEMS[gateIndex],
        );
        // Its lock at its right end, right of its words
        const lock = drawingBox(
          shapeBy(svg, GATE_NAMES[gateIndex]).parentElement!.querySelector(
            ':scope > g rect',
          ) as SVGGraphicsElement,
        );
        expect(lock.left).toBeGreaterThan(drawingBox(inGate[1]).right);
        expect(gate.right - lock.right).toBeLessThan(12);
        expect(lock.right).toBeLessThan(gate.right);
        // In the middle of its line: as far from the fork as from where it joins again
        const lineIn = paths.find(path => {
          const end = path.getPointAtLength(path.getTotalLength());
          return (
            Math.abs(end.x - gate.left) < 0.5 &&
            Math.abs(end.y - centreYOf(gate)) < 0.5
          );
        })!;
        const lineOut = paths.find(path => {
          const start = path.getPointAtLength(0);
          return (
            Math.abs(start.x - gate.right) < 0.5 &&
            Math.abs(start.y - centreYOf(gate)) < 0.5
          );
        })!;
        // The fork: where the line in turns onto the gate's row
        const lengthIn = lineIn.getTotalLength();
        let forkX = 0;
        for (let along = lengthIn; along >= 0; along -= 0.5) {
          const point = lineIn.getPointAtLength(along);
          if (Math.abs(point.y - centreYOf(gate)) > 0.1) break;
          forkX = point.x;
        }
        let rejoinX = 0;
        for (let along = 0; along <= lineOut.getTotalLength(); along += 0.5) {
          const point = lineOut.getPointAtLength(along);
          if (Math.abs(point.y - centreYOf(gate)) > 0.1) break;
          rejoinX = point.x;
        }
        expect(gate.left - forkX).toBeGreaterThan(0);
        expect(gate.left - forkX).toBeCloseTo(rejoinX - gate.right, 0);
      });

      // SBA-2-4: the other labels, each by its part
      const labelBox = (words: string) => drawingBox(textIn(svg, words));
      const write = labelBox('WRITE');
      expect(write.left).toBeGreaterThan(centreXOf(figure));
      expect(write.top).toBeGreaterThan(figure.bottom);
      expect(write.bottom).toBeLessThan(stele.top);
      const overHarness = labelBox('HARNESS');
      expect(overHarness.bottom).toBeLessThanOrEqual(harness.top);
      expect(centreXOf(overHarness)).toBeCloseTo(centreXOf(harness), 0);
      const overTests = labelBox('TESTS');
      expect(overTests.bottom).toBeLessThan(gates[0].top);
      expect(centreXOf(overTests)).toBeCloseTo(centreXOf(gates[0]), 0);
      const ampersand = labelBox('&');
      // On the join: its middle inside the join's circle
      expect(
        Math.hypot(
          centreXOf(ampersand) - centreXOf(join),
          centreYOf(ampersand) - centreYOf(join),
        ),
      ).toBeLessThan(join.width / 2);
      const overProd = labelBox('PROD');
      expect(overProd.bottom).toBeLessThanOrEqual(prod.top);
      expect(centreXOf(overProd)).toBeCloseTo(centreXOf(prod), 0);

      // SBA-2-3: REDO, bold, on the way back from the join to the harness
      const redo = textIn(svg, 'REDO');
      expect(weightOf(redo)).toBeGreaterThanOrEqual(700);
      const wayBack = paths.find(
        path => getComputedStyle(path).strokeDasharray !== 'none',
      )!;
      const way = drawingBox(wayBack);
      const redoBox = drawingBox(redo);
      expect(way.right).toBeCloseTo(centreXOf(join), 0);
      expect(way.left).toBeCloseTo(centreXOf(harness), 0);
      expect(Math.abs(centreYOf(redoBox) - way.bottom)).toBeLessThan(4);
      expect(redoBox.left).toBeGreaterThan(way.left);
      expect(redoBox.right).toBeLessThan(way.right);
    });

    it('spec-bound-autonomy-drawing:MO-1 spec-bound-autonomy-drawing:MO-1-1 spec-bound-autonomy-drawing:MO-1-2 spec-bound-autonomy-drawing:A1 spec-bound-autonomy-drawing:SBA-3-1 spec-bound-autonomy-drawing:SBA-4 out of the window the drawing waits on its first frame, all four locks not yet tested and REDO grey; half in the window it starts from there and plays over and over; less than half in the window, or the card on another case, pauses it, and it goes on from where it paused when back', async () => {
      // MO-1: out of the window, it waits on its first frame
      expect(shareInWindow()).toBeLessThan(0.5);
      await wait(SETTLE_MS);
      expect(isDrawn(playingSvg())).toBe(true);
      expect(isDrawn(stillSvg())).toBe(false);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      const first = momentNow();
      const {
        locks: firstLocks,
        signals: firstSignals,
        redoLineRed,
        redoLabelRed,
      } = first;
      // All four locks not yet tested (SBA-3-1), and REDO grey (SBA-4)
      for (const name of GATE_NAMES) {
        expect(firstLocks[name]).toMatchObject({
          state: 'untested',
          crossShown: false,
        });
      }
      expect(redoLineRed).toBe(false);
      expect(redoLabelRed).toBe(false);
      expect(firstSignals.filter(signal => signal.build)).toHaveLength(0);

      // MO-1: less than half in the window, it still waits
      await showShareOfDrawing(0.3, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      expect(momentNow()).toEqual(first);
      // Half in the window, it plays from its first frame
      await showShareOfDrawing(0.6, CutEdge.Bottom);
      await expectPlaying();
      expect(playTime()).toBeLessThan(1);

      // MO-1-1: scrolled on until less than half is in, it pauses
      await showShareOfDrawing(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = playTime();
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      // and back, it goes on from where it paused
      await showShareOfDrawing(0.6, CutEdge.Top);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);

      // MO-1-2: the card on its second case, it pauses; back on the first, it goes on
      await showShareOfDrawing(1, CutEdge.Bottom);
      await userEvent.click(nextArrow(ENGINEERING));
      await expectPosition(ENGINEERING, '2 / 3');
      await expectPaused();
      const pausedOnSecond = playTime();
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedOnSecond);
      await userEvent.click(previousArrow(ENGINEERING));
      await expectPosition(ENGINEERING, '1 / 3');
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedOnSecond);

      // MO-1: over and over: well past one loop, it is still moving
      playingSvg().setCurrentTime(FILM_LENGTH * 2);
      await expectPlaying();
      const later = momentNow();
      await expect.poll(momentNow).not.toEqual(later);
    });

    it('spec-bound-autonomy-drawing:MO-5 while the reader is in another window or app the drawing pauses, and when they come back it goes on from where it paused', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      await leaveWindow();
      await expectPaused();
      const pausedAt = playTime();
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      await comeBackToWindow();
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);
    });

    it('the drawing moves on 30 times a second, every other frame of the screen, and its clock keeps time', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const times = new Set<number>();
      const from = playTime();
      const started = performance.now();
      while (performance.now() - started < 1000) {
        times.add(playTime());
        await nextFrames(1);
      }
      const elapsed = (performance.now() - started) / 1000;
      expect(times.size).toBeGreaterThanOrEqual(26);
      expect(times.size).toBeLessThanOrEqual(32);
      expect(playTime() - from).toBeGreaterThan(elapsed - 0.15);
      expect(playTime() - from).toBeLessThan(elapsed + 0.15);
    });

    it('spec-bound-autonomy-drawing:MO-2 spec-bound-autonomy-drawing:MO-2-1 spec-bound-autonomy-drawing:MO-2-2 spec-bound-autonomy-drawing:MO-2-3 spec-bound-autonomy-drawing:MO-2-4 spec-bound-autonomy-drawing:SBA-1 spec-bound-autonomy-drawing:SBA-3 spec-bound-autonomy-drawing:SBA-3-1 spec-bound-autonomy-drawing:SBA-3-2 spec-bound-autonomy-drawing:SBA-3-3 spec-bound-autonomy-drawing:SBA-4 played through, the spec goes into the harness, the first round fails at INT and goes back along REDO, the second passes and ships into PROD, the locks go back to not yet tested together and it starts over, about every 14 seconds, every signal of the build at one pace, every lock switching at once and every line whole', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const svg = playingSvg();
      const film = await filmDrawing(FILM_LENGTH);
      // MO-2: each time round about 14 seconds: the spec's signal shows again when it starts over
      const startsOver = film.find(
        ({at, signals}) => at > 2 && signals.some(signal => !signal.build),
      )!.at;
      expect(startsOver).toBeGreaterThan(12.5);
      expect(startsOver).toBeLessThan(15.5);
      const frames = film.filter(({at}) => at < startsOver);

      const harness = drawingBox(shapeBy(svg, 'HARNESS'));
      const join = drawingBox(shapeBy(svg, '&'));
      const prod = drawingBox(shapeBy(svg, 'PROD'));
      const gateBoxes = Object.fromEntries(
        GATE_NAMES.map(name => [name, drawingBox(shapeBy(svg, name))]),
      );
      const stele = steleBox(svg);

      // SBA-1: every line whole in every frame; MO-2: no lock ever half shown
      for (const {linesShown, lineCount, locks} of frames) {
        expect(linesShown).toBe(lineCount);
        for (const name of GATE_NAMES) {
          expect(locks[name].halfShown).toBe(false);
        }
      }
      for (const lock of svg.querySelectorAll('text + text + g')) {
        expect(lock.getAnimations({subtree: true})).toHaveLength(0);
      }

      // MO-2-1: a signal carries the spec from the stele into the harness
      const inkFrames = frames.filter(frame =>
        frame.signals.some(signal => !signal.build),
      );
      const inkAt = (frame: FilmFrame) =>
        frame.signals.find(signal => !signal.build)!;
      expect(inkAt(inkFrames[0]).x).toBeLessThan(stele.right + 6);
      expect(inkAt(inkFrames[inkFrames.length - 1]).x).toBeGreaterThan(
        harness.left - 6,
      );
      const inkGone = inkFrames[inkFrames.length - 1].at + FILM_STEP;
      // then the harness's dashed box runs for about a second, twice in all
      const runs = stretches(
        frames.slice(1),
        frame =>
          frame.harnessDashOffset !==
          frames[frames.indexOf(frame) - 1].harnessDashOffset,
      );
      expect(runs).toHaveLength(2);
      for (const [start, end] of runs) {
        expect(end - start + FILM_STEP).toBeGreaterThan(0.8);
        expect(end - start + FILM_STEP).toBeLessThan(1.3);
      }
      const [[firstRunStart, firstRunEnd], [secondRunStart, secondRunEnd]] =
        runs;
      expect(Math.abs(firstRunStart - inkGone)).toBeLessThanOrEqual(
        FILM_STEP * 1.5,
      );

      /**
       * One round, from `departs`: four signals leave the harness
       * together, each goes into its gate, the nearest first, and is out of
       * sight there for about a second; a passing gate's lock opens as its
       * signal leaves, and the signal runs on to the join.
       */
      const checkRound = (departs: number, failing: string[]) => {
        const leaving = frames.find(frame => frame.at === departs)!;
        const out = buildSignals(leaving);
        expect(out).toHaveLength(4);
        for (const {x, y} of out) {
          expect(x).toBeGreaterThanOrEqual(harness.right - 1);
          expect(x).toBeLessThan(harness.right + 10);
          expect(y).toBeCloseTo(centreYOf(harness), 0);
        }
        const entries: Record<string, number> = {};
        const leaves: Record<string, number> = {};
        for (const name of GATE_NAMES) {
          const box = gateBoxes[name];
          const roundEnd = departs + 4;
          // The signal that goes into this gate
          const into = frames.find(
            frame =>
              frame.at >= departs &&
              frame.at <= roundEnd &&
              buildSignals(frame).some(signal => isInside(signal, box)),
          )!;
          const {index} = buildSignals(into).find(signal =>
            isInside(signal, box),
          )!;
          const track = trackOf(frames, index, departs, roundEnd);
          const inside = track.filter(
            ({signal}) => signal && isInside(signal, box),
          );
          // Out of sight in its gate
          for (const {signal} of inside) expect(signal!.inSight).toBe(false);
          entries[name] = inside[0].at;
          const after = track.find(
            ({at, signal}) =>
              at > entries[name] && signal && signal.x > box.right,
          );
          const passes = !failing.includes(name);
          if (!passes) {
            // It stays in the gate: never seen past it
            expect(after).toBeUndefined();
            continue;
          }
          leaves[name] = after!.at;
          expect(leaves[name] - entries[name]).toBeGreaterThan(0.6);
          expect(leaves[name] - entries[name]).toBeLessThan(1.2);
          // Its lock opens as it leaves
          const opens = firstFrame(
            frames,
            frame => lockWord(frame, name) === 'passed',
            departs,
          )!;
          expect(Math.abs(opens.at - leaves[name])).toBeLessThanOrEqual(
            FILM_STEP * 1.5,
          );
          // and it runs on to the join
          expect(
            track.some(
              ({at, signal}) =>
                at > leaves[name] && signal && signal.x >= join.left,
            ),
          ).toBe(true);
        }
        // The nearest gates first
        const distance = (name: string) =>
          Math.abs(centreYOf(gateBoxes[name]) - centreYOf(harness));
        for (const near of GATE_NAMES) {
          for (const far of GATE_NAMES) {
            if (distance(near) < distance(far)) {
              expect(entries[near]).toBeLessThan(entries[far]);
            }
          }
        }
        return {entries, leaves};
      };

      // MO-2-2: the first round, once the harness has run
      const roundOne = firstFrame(
        frames,
        frame => buildSignals(frame).length > 0,
      )!.at;
      expect(roundOne).toBeGreaterThanOrEqual(firstRunEnd);
      const {entries: firstEntries, leaves: firstLeaves} = checkRound(
        roundOne,
        [FAILING],
      );
      // INT fails: its lock stays shut and turns red
      const turnsRed = firstFrame(
        frames,
        frame => lockWord(frame, FAILING) === 'failed',
      )!.at;
      expect(turnsRed - firstEntries[FAILING]).toBeGreaterThan(0.6);
      expect(turnsRed - firstEntries[FAILING]).toBeLessThan(1.2);
      for (const frame of frames.filter(
        ({at}) => at >= roundOne && at < secondRunStart,
      )) {
        expect(lockWord(frame, FAILING)).not.toBe('passed');
      }
      // SBA-3: shut and red, with a red cross beside it, which flashes twice and stays
      const crossShows = stretches(
        frames,
        frame => frame.locks[FAILING].crossShown,
      );
      expect(crossShows).toHaveLength(3);
      expect(Math.abs(crossShows[0][0] - turnsRed)).toBeLessThanOrEqual(
        FILM_STEP,
      );
      for (const [start, end] of crossShows.slice(0, 2)) {
        expect(end - start).toBeLessThan(0.4);
      }
      const redLock = stretches(
        frames,
        frame => lockWord(frame, FAILING) === 'failed',
      );
      expect(redLock).toHaveLength(1);
      const [[, redUntil]] = redLock;
      expect(crossShows[2][1]).toBeCloseTo(redUntil, 5);
      const failing = frames.find(({at}) => at === crossShows[2][0])!;
      expect(failing.locks[FAILING]).toMatchObject({open: false, red: true});
      // SBA-3-2: a passed lock is open and green
      expect(failing.locks.UNIT).toMatchObject({open: true, green: true});

      // MO-2-3: the join shows a red ring, after the passing signals reach it
      const ringLit = firstFrame(frames, frame => frame.joinRing > 0.5)!.at;
      expect(frames.every(({joinRingRed}) => joinRingRed)).toBe(true);
      expect(ringLit).toBeGreaterThan(Math.max(...Object.values(firstLeaves)));
      expect(ringLit).toBeLessThan(secondRunStart);
      // a signal goes back along REDO into the harness
      const backFrame = firstFrame(
        frames,
        frame =>
          buildSignals(frame).some(signal => signal.y > harness.bottom + 40),
        ringLit,
      )!;
      const {index: backIndex} = buildSignals(backFrame).find(
        signal => signal.y > harness.bottom + 40,
      )!;
      const back = trackOf(frames, backIndex, ringLit, secondRunStart).filter(
        ({signal}) => signal,
      );
      const goesBack = back[0].at;
      const [{signal: backStart}] = back;
      const {signal: backEnd} = back[back.length - 1];
      expect(backStart!.x).toBeCloseTo(centreXOf(join), 0);
      expect(backEnd!.x).toBeCloseTo(centreXOf(harness), 0);
      // Its last moment seen is at most a step short of the harness
      expect(backEnd!.y - harness.bottom).toBeLessThan(15);
      // REDO turns red with the join's ring, and stays red until the signal is back
      const redoRed = stretches(
        frames,
        ({redoLineRed, redoLabelRed}) => redoLineRed && redoLabelRed,
      );
      expect(redoRed).toHaveLength(1);
      const backAt = back[back.length - 1].at + FILM_STEP;
      const [[redoTurnsRed, redoRedUntil]] = redoRed;
      expect(Math.abs(redoTurnsRed - ringLit)).toBeLessThanOrEqual(FILM_STEP);
      expect(redoTurnsRed).toBeLessThanOrEqual(goesBack);
      // As it reaches the harness the redo starts: REDO grey again, every lock
      // not yet tested, the cross gone, and the harness's box runs again
      expect(Math.abs(redoRedUntil + FILM_STEP - backAt)).toBeLessThanOrEqual(
        FILM_STEP * 1.5,
      );
      // REDO's line and label are never apart
      for (const {redoLineRed, redoLabelRed} of frames) {
        expect(redoLineRed).toBe(redoLabelRed);
      }
      const reset = firstFrame(
        frames,
        frame => GATE_NAMES.every(name => lockWord(frame, name) === 'untested'),
        ringLit,
      )!.at;
      expect(Math.abs(reset - backAt)).toBeLessThanOrEqual(FILM_STEP * 1.5);
      // Until then the passed locks stay open and green
      for (const frame of frames.filter(
        ({at}) => at >= Math.max(...Object.values(firstLeaves)) && at < reset,
      )) {
        for (const name of PASSING) {
          expect(lockWord(frame, name)).toBe('passed');
        }
      }
      expect(Math.abs(redUntil + FILM_STEP - backAt)).toBeLessThanOrEqual(
        FILM_STEP * 1.5,
      );
      expect(
        Math.abs(crossShows[2][1] + FILM_STEP - backAt),
      ).toBeLessThanOrEqual(FILM_STEP * 1.5);
      expect(Math.abs(secondRunStart - backAt)).toBeLessThanOrEqual(
        FILM_STEP * 1.5,
      );

      // MO-2-4: the second round, all four pass
      const roundTwo = firstFrame(
        frames,
        frame => buildSignals(frame).length === 4,
        secondRunStart,
      )!.at;
      expect(roundTwo).toBeGreaterThanOrEqual(secondRunEnd);
      const {leaves: secondLeaves} = checkRound(roundTwo, []);
      // The build ships into PROD, which shows a green ring for about a second
      const shipFrame = firstFrame(
        frames,
        frame => buildSignals(frame).some(signal => signal.x > join.right),
        Math.max(...Object.values(secondLeaves)),
      )!;
      const {index: shipIndex} = buildSignals(shipFrame).find(
        signal => signal.x > join.right,
      )!;
      const ship = trackOf(frames, shipIndex, shipFrame.at, FILM_LENGTH).filter(
        ({signal}) => signal,
      );
      const {signal: shipEnd} = ship[ship.length - 1];
      expect(shipEnd!.x).toBeGreaterThan(prod.left);
      const prodRing = stretches(frames, frame => frame.prodRing > 0);
      expect(frames.every(({prodRingGreen}) => prodRingGreen)).toBe(true);
      expect(prodRing).toHaveLength(1);
      const [[ringStart, ringEnd]] = prodRing;
      expect(Math.abs(ringStart - ship[ship.length - 1].at)).toBeLessThan(0.2);
      expect(ringEnd - ringStart).toBeGreaterThan(0.8);
      expect(ringEnd - ringStart).toBeLessThan(1.6);

      // Then the four locks go back to not yet tested together, and it starts over
      const lastOpen = frames.findLastIndex(frame =>
        GATE_NAMES.every(name => lockWord(frame, name) === 'passed'),
      );
      expect(frames[lastOpen].at).toBeGreaterThan(ringEnd);
      expect(
        GATE_NAMES.every(
          name => lockWord(frames[lastOpen + 1], name) === 'untested',
        ),
      ).toBe(true);
      const restart = firstFrame(
        film,
        frame => buildSignals(frame).length > 0,
        startsOver,
      )!.at;
      // The first round leaves as long after the start as it did the first time
      expect(Math.abs(restart - startsOver - roundOne)).toBeLessThanOrEqual(
        FILM_STEP * 1.5,
      );

      // Every signal is in the theme's ink, the spec's and the build's
      for (const {signals} of frames) {
        expect(signals.every(({inInk}) => inInk)).toBe(true);
      }

      // MO-2: every signal of the build moves at the same pace, outside the gates that hold it while they test
      const paces: number[] = [];
      const indexes = new Set(
        frames.flatMap(frame => buildSignals(frame).map(({index}) => index)),
      );
      for (const index of indexes) {
        const seen: number[] = [];
        frames.slice(1).forEach((frame, step) => {
          const now = frame.signals.find(signal => signal.index === index);
          const before = frames[step].signals.find(
            signal => signal.index === index,
          );
          if (!now || !before) return;
          const inAGate = [now, before].some(signal =>
            Object.values(gateBoxes).some(box => isInside(signal, box)),
          );
          if (inAGate) return;
          const {x: nowX, y: nowY} = now;
          const {x: beforeX, y: beforeY} = before;
          const distance = Math.hypot(nowX - beforeX, nowY - beforeY);
          if (distance > 0.5) seen.push(distance / FILM_STEP);
        });
        if (seen.length === 0) continue;
        seen.sort((slower, faster) => slower - faster);
        paces.push(seen[Math.floor(seen.length / 2)]);
      }
      // The eight through the gates, the one back along REDO, and the one into PROD
      expect(paces).toHaveLength(10);
      for (const pace of paces) {
        expect(pace / paces[0]).toBeGreaterThan(0.95);
        expect(pace / paces[0]).toBeLessThan(1.05);
      }
    });

    it('spec-bound-autonomy-drawing:MO-3 changing the theme while the drawing plays doesn’t stop it or start it over, and it plays the same in both themes', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const svg = playingSvg();
      // The same moment, in both themes
      const momentAt = async (at: number) => {
        await holdAt(at);
        const {signals, ...look} = momentNow();
        await letPlay();
        return {look, signals: signals.map(({index, x, y}) => ({index, x, y}))};
      };
      const inPaper = await momentAt(3.4);
      svg.setCurrentTime(2);
      await expectPlaying();
      const before = playTime();
      await seal().click();
      await expect.poll(pageIsInk).toBe(true);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(before);
      expect(await isRunning()).toBe(true);
      const inInk = await momentAt(3.4);
      expect(inInk).toEqual(inPaper);
    });

    it('product-section:CARD-7 no other drawing in the section moves', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const section = sectionOf(WORKBENCH);
      const moving = Array.from(section.querySelectorAll('svg')).filter(
        svg =>
          svg.querySelector('animate, animateMotion, animateTransform, set') !==
            null || svg.getAnimations({subtree: true}).length > 0,
      );
      expect(moving).toEqual([playingSvg()]);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('spec-bound-autonomy-drawing:MO-4 spec-bound-autonomy-drawing:SBA-3 spec-bound-autonomy-drawing:SBA-3-2 spec-bound-autonomy-drawing:SBA-3-3 spec-bound-autonomy-drawing:SBA-4 under reduced motion the drawing shows the moment the first round fails, still: UNIT, COMP and E2E open, INT shut and red with a red cross beside it, no signal; in the window, it doesn’t move', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(isDrawn(stillSvg())).toBe(true);
      expect(isDrawn(playingSvg())).toBe(false);
      const still = momentNow();
      const {locks, signals, linesShown, lineCount, redoLineRed, redoLabelRed} =
        still;
      for (const name of PASSING) {
        expect(locks[name]).toMatchObject({
          state: 'passed',
          crossShown: false,
        });
      }
      expect(locks[FAILING]).toMatchObject({
        state: 'failed',
        crossShown: true,
      });
      expect(redoLineRed).toBe(true);
      expect(redoLabelRed).toBe(true);
      expect(signals).toHaveLength(0);
      expect(linesShown).toBe(lineCount);
      // The red cross beside the failing gate, on its row
      const svg = stillSvg();
      const gate = drawingBox(shapeBy(svg, FAILING));
      const cross = textIn(svg, FAILING).parentElement!.querySelector(
        ':scope > path',
      ) as SVGPathElement;
      expect(getComputedStyle(cross).stroke).toBe(red());
      const crossBox = drawingBox(cross);
      expect(crossBox.left).toBeGreaterThanOrEqual(gate.right);
      expect(crossBox.left - gate.right).toBeLessThan(10);
      expect(centreYOf(crossBox)).toBeCloseTo(centreYOf(gate), 0);
      // MO-4: it never moves, and the still frame stays
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      await wait(SETTLE_MS);
      expect(playTime()).toBe(0);
      expect(isDrawn(stillSvg())).toBe(true);
      expect(momentNow()).toEqual(still);
    });
  });
});
