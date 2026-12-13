// Spec: design/specs/drawings/idea-library-drawing.md
import {beforeEach, describe, expect, it} from 'vitest';
import {commands} from 'vitest/browser';
import type {IdeaLibraryMoment} from '../../../../../../test/ideaLibrary';
import {CutEdge} from '../../../../../../test/component/demoVideo';
import {
  comeBackToWindow,
  leaveWindow,
  pageIsInk,
  renderHomePage,
  seal,
} from '../../../../../../test/component/homePage';
import {
  type IdeaLibraryFrame,
  expectPaused,
  expectPlaying,
  filmDrawing,
  holdAt,
  isRunning,
  letPlay,
  momentNow,
  playTime,
  playingSvg,
  shareInWindow,
  showShareOfDrawing,
  stillSvg,
} from '../../../../../../test/component/ideaLibrary';
import {
  FILM_STEP,
  drawingBox,
  isDrawn,
} from '../../../../../../test/component/movingDrawing';
import {wait} from '../../../../../../test/component/productSection';

/** The drawing's words, as the spec writes them (IL-2) */
const LIBRARY = 'IDEAS LIBRARY';
const INBOX = 'INBOX';
const CARD_NUMBER = 'NO. 043';
const QUERY = 'paper planes';

/** The canvas's height, which the room below the search box is measured to */
const CANVAS_HEIGHT = 333;
/** Long enough for a drawing that was going to start to have started */
const SETTLE_MS = 600;
/** How long the film runs: past the end of its first loop, about 14 seconds in (MO-3) */
const FILM_LENGTH = 15;
/** Well past the first round's plane, and before the next round's */
const ROUND_ONE = 10;
/** A moment well inside the last frame's hold (MO-3) */
const HOLDING = 12.4;

/** A place the reader reads: its edges and middle, in the drawing's units */
type Place = NonNullable<IdeaLibraryMoment['me']>;

/** A text in the playing drawing, by its words */
const textOf = (words: string) =>
  Array.from(playingSvg().querySelectorAll('text')).find(
    text => text.textContent === words,
  )!;

/** The bookcase's frame: the widest line at the top of the drawing */
const bookcaseFrame = () =>
  drawingBox(
    Array.from(playingSvg().querySelectorAll('path'))
      .filter(path => drawingBox(path).width > 200)
      .sort((upper, lower) => drawingBox(upper).top - drawingBox(lower).top)[0],
  );

/** The drawing at `at` seconds into its play, its clock held there */
const momentAt = async (at: number) => {
  await holdAt(at);
  return momentNow();
};

/** Whether one place lies inside another, `slack` units allowed */
const isWithin = (
  {left, right, top, bottom}: Place,
  outer: Place,
  slack = 0.5,
) => {
  const {
    left: outerLeft,
    right: outerRight,
    top: outerTop,
    bottom: outerBottom,
  } = outer;
  return (
    left >= outerLeft - slack &&
    right <= outerRight + slack &&
    top >= outerTop - slack &&
    bottom <= outerBottom + slack
  );
};

/** How far apart two places' middles are */
const distance = ({x: fromX, y: fromY}: Place, {x: toX, y: toY}: Place) =>
  Math.hypot(fromX - toX, fromY - toY);

/** The first frame at or after `from` where `test` holds */
const firstFrame = (
  frames: readonly IdeaLibraryFrame[],
  test: (frame: IdeaLibraryFrame) => boolean,
  from = 0,
) => frames.find(frame => frame.at >= from - 1e-9 && test(frame))!;

/** The frames from `from` to `to`, both included */
const framesBetween = (
  frames: readonly IdeaLibraryFrame[],
  from: number,
  to: number,
) => frames.filter(({at}) => at >= from - 1e-9 && at <= to + 1e-9);

/** The stretches of time where `test` holds, as [start, end] */
const stretches = (
  frames: readonly IdeaLibraryFrame[],
  test: (frame: IdeaLibraryFrame) => boolean,
) => {
  const found: [number, number][] = [];
  for (const frame of frames) {
    if (!test(frame)) continue;
    const last = found[found.length - 1];
    if (last && Math.abs(last[1] + FILM_STEP - frame.at) < 1e-6) {
      last[1] = frame.at;
    } else {
      found.push([frame.at, frame.at]);
    }
  }
  return found;
};

/** The start of a round: only me, the empty inbox and the bookcase, its gap empty (IL-3) */
const expectStartOfRound = (moment: IdeaLibraryMoment) => {
  const {
    card,
    cardInTray,
    tray,
    me,
    idea,
    plane,
    claude,
    spine,
    gap,
    found,
    wayBack,
    backDot,
    ring,
    search,
  } = moment;
  expect(me).not.toBeNull();
  expect(tray).not.toBeNull();
  expect(cardInTray).toBe(false);
  expect(card.shown).toBe(0);
  expect(idea.scale).toBe(0);
  expect(plane.shown).toBe(0);
  expect(claude.shown).toBe(0);
  // The gap empty: no spine in it, and not yet outlined
  expect(spine.shown).toBe(0);
  expect(gap.outlineShown).toBe(0);
  expect(found.shown).toBe(0);
  expect(wayBack.shown).toBe(0);
  expect(backDot.shown).toBe(0);
  expect(ring.shown).toBe(0);
  // The search box isn't there
  expect(search.shown).toBe(0);
};

/** The last frame: the card found and pulled out, the line back to me, paper planes in the search box, nothing else (IL-4) */
const expectLastFrame = (moment: IdeaLibraryMoment) => {
  const {
    card,
    cardInTray,
    me,
    idea,
    plane,
    claude,
    spine,
    gap,
    found,
    wayBack,
    backDot,
    ring,
    search,
  } = moment;
  const {tilt, place: cardPlace} = card;
  const {place: gapPlace, outlineShown} = gap;
  const {
    left: cardLeft,
    right: cardRight,
    bottom: cardBottom,
    y: cardY,
  } = cardPlace!;
  const {left: gapLeft, right: gapRight, top: gapTop, y: gapY} = gapPlace!;
  const {x: meX, top: meTop, right: meRight, bottom: meBottom} = me!;
  // IL-4-1: the card, numbered and tagged, pulled out at a slant from the gap, which is a dashed outline
  expect(card).toMatchObject({
    shown: 1,
    written: 1,
    tagShown: 1,
    tagRed: true,
  });
  expect(tilt).toBeLessThan(-3);
  expect(tilt).toBeGreaterThan(-10);
  expect(cardBottom).toBeGreaterThan(gapTop);
  expect(cardLeft).toBeLessThan(gapLeft);
  expect(cardRight).toBeGreaterThan(gapRight);
  expect(cardY).toBeLessThan(gapY);
  expect(outlineShown).toBe(1);
  expect(spine.shown).toBe(0);
  expect(found.shown).toBe(0);
  // IL-4-2: a faint dashed line from the card to me
  const {shown: wayShown, place: wayPlace} = wayBack;
  expect(wayShown).toBe(1);
  const {
    left: wayLeft,
    right: wayRight,
    top: wayTop,
    bottom: wayBottom,
  } = wayPlace!;
  expect(wayRight).toBeGreaterThan(cardLeft - 5);
  expect(wayTop).toBeLessThan(cardBottom);
  expect(wayLeft).toBeLessThan(meRight);
  expect(wayBottom).toBeGreaterThan(meTop - 5);
  // IL-4-3: the search box under me, reading paper planes
  expect(search).toMatchObject({shown: 1, typed: 1});
  expect(search.place!.top).toBeGreaterThan(meBottom);
  expect(search.place!.x).toBeCloseTo(meX, 0);
  // IL-4-4: the inbox empty, and no Claude, idea or plane
  expect(cardInTray).toBe(false);
  expect(claude.shown).toBe(0);
  expect(idea.scale).toBe(0);
  expect(plane.shown).toBe(0);
  expect(backDot.shown).toBe(0);
  expect(ring.shown).toBe(0);
};

describe('the Idea Library drawing', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('idea-library-drawing:IL-1 idea-library-drawing:IL-2 the left column holds the inbox, the desk, me and the search box on one centre line, top to bottom; the bookcase fills the right, its top level with the inbox and its bottom with my circle; the room above IDEAS LIBRARY and below the search box is the same; the words are IDEAS LIBRARY, INBOX, NO. 043 and paper planes, each in its place', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      // The card on the desk, numbered: Claude writes on it there
      const {
        tray: trayPlace,
        card: {place: deskPlace, written: deskWritten},
        me: mePlace,
      } = await momentAt(5.75);
      const {
        search: {place: searchPlace, typed},
      } = await momentAt(HOLDING);
      const tray = trayPlace!;
      const desk = deskPlace!;
      const me = mePlace!;
      const search = searchPlace!;
      const {x: trayX, top: trayTop, bottom: trayBottom} = tray;
      const {top: deskTop, bottom: deskBottom} = desk;
      const {top: meTop, bottom: meBottom} = me;
      const {
        top: searchTop,
        bottom: searchBottom,
        left: searchLeft,
        right: searchRight,
      } = search;
      const inboxLabel = drawingBox(textOf(INBOX));
      const libraryLabel = drawingBox(textOf(LIBRARY));
      const frame = bookcaseFrame();

      // IL-1: one column on one centre line, top to bottom
      for (const part of [desk, me, search]) {
        expect(part.x).toBeCloseTo(trayX, 0);
      }
      expect(inboxLabel.top).toBeGreaterThanOrEqual(trayBottom);
      expect(deskTop).toBeGreaterThan(inboxLabel.bottom);
      expect(deskBottom).toBeLessThan(meTop);
      expect(searchTop).toBeGreaterThan(meBottom);
      // The bookcase on the right, top and bottom aligned with the column
      for (const part of [tray, desk, me, search]) {
        expect(frame.left).toBeGreaterThan(part.right);
      }
      expect(frame.top).toBeCloseTo(trayTop, 0);
      expect(frame.bottom).toBeCloseTo(meBottom, 0);
      // The same room above IDEAS LIBRARY and below the search box
      expect(
        Math.abs(libraryLabel.top - (CANVAS_HEIGHT - searchBottom)),
      ).toBeLessThan(3);

      // IL-2: the drawing's words, and nothing else
      const words = Array.from(playingSvg().querySelectorAll('text')).map(
        text => text.textContent,
      );
      expect(words.toSorted()).toEqual(
        [LIBRARY, INBOX, CARD_NUMBER, QUERY].toSorted(),
      );
      // IDEAS LIBRARY over the bookcase's top left corner
      expect(libraryLabel.left).toBeCloseTo(frame.left, 0);
      expect(libraryLabel.bottom).toBeLessThanOrEqual(frame.top);
      expect(frame.top - libraryLabel.bottom).toBeLessThan(10);
      // INBOX under the tray, in its middle
      expect(inboxLabel.left + inboxLabel.width / 2).toBeCloseTo(trayX, 0);
      expect(inboxLabel.top - trayBottom).toBeLessThan(10);
      // NO. 043 on the card once Claude has written it
      expect(deskWritten).toBe(1);
      const number = textOf(CARD_NUMBER).getBoundingClientRect();
      const face = textOf(CARD_NUMBER)
        .parentElement!.querySelector(':scope > rect')!
        .getBoundingClientRect();
      expect(number.left).toBeGreaterThan(face.left);
      expect(number.right).toBeLessThan(face.right);
      expect(number.top).toBeGreaterThan(face.top);
      expect(number.bottom).toBeLessThan(face.bottom);
      // paper planes in the search box once Mars has typed it
      expect(typed).toBe(1);
      const query = drawingBox(textOf(QUERY));
      expect(query.left).toBeGreaterThan(searchLeft);
      expect(query.right).toBeLessThan(searchRight);
      expect(query.top).toBeGreaterThan(searchTop);
      expect(query.bottom).toBeLessThan(searchBottom);
    });

    it('idea-library-drawing:IL-3 idea-library-drawing:MO-1 idea-library-drawing:A1 out of the window the drawing waits on the start of a round, only me, the empty inbox and the bookcase; half in the window it starts from there and plays over and over; less than half in the window pauses it, and it goes on from where it paused when half is back', async () => {
      // MO-1: out of the window, it waits on the start of a round
      expect(shareInWindow()).toBeLessThan(0.5);
      await wait(SETTLE_MS);
      expect(isDrawn(playingSvg())).toBe(true);
      expect(isDrawn(stillSvg())).toBe(false);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      const first = momentNow();
      expectStartOfRound(first);

      // Less than half in the window, it still waits
      await showShareOfDrawing(0.3, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      expect(momentNow()).toEqual(first);
      // Half in the window, it plays from the start of a round
      await showShareOfDrawing(0.6, CutEdge.Bottom);
      await expectPlaying();
      expect(playTime()).toBeLessThan(1);

      // Scrolled on until less than half is in, it pauses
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

      // Over and over: well past one loop, it is still moving
      playingSvg().setCurrentTime(FILM_LENGTH * 2);
      await expectPlaying();
      const later = momentNow();
      await expect.poll(momentNow).not.toEqual(later);
    });

    it('idea-library-drawing:MO-6 while the reader is in another window or app the drawing pauses, and when they come back it goes on from where it paused', async () => {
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

    it('idea-library-drawing:MO-2 idea-library-drawing:MO-2-1 idea-library-drawing:MO-2-2 idea-library-drawing:MO-2-3 idea-library-drawing:MO-2-4 idea-library-drawing:MO-2-5 idea-library-drawing:MO-2-6 idea-library-drawing:MO-2-7 idea-library-drawing:MO-2-8 idea-library-drawing:MO-2-9 idea-library-drawing:MO-3 idea-library-drawing:IL-4 idea-library-drawing:IL-4-1 idea-library-drawing:IL-4-2 idea-library-drawing:IL-4-3 idea-library-drawing:IL-4-4 played through, a round of about 11 seconds: the idea pops up and folds into a plane, which flies into the inbox; the card is taken onto the desk, numbered and tagged by Claude, filed as a spine; the search is typed, the spine found and pulled out, and a red dot comes back to me; the last frame holds two seconds, everything fades together, and it starts over, about 14 seconds in all', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const frames = await filmDrawing(FILM_LENGTH);
      const [{tray: trayPlace, me: mePlace, gap}] = frames;
      const tray = trayPlace!;
      const me = mePlace!;
      const gapPlace = gap.place!;
      const {
        x: trayX,
        left: trayLeft,
        right: trayRight,
        top: trayTop,
        bottom: trayBottom,
      } = tray;
      const {x: meX, top: meTop, right: meRight, bottom: meBottom} = me;
      const {x: gapX, top: gapTop} = gapPlace;
      const inboxLabel = drawingBox(textOf(INBOX));

      // MO-2-1: the idea pops up over my head, overshooting, with four short rays
      const ideaFrames = frames.filter(
        ({at, idea}) => at < 2 && idea.scale > 0,
      );
      expect(ideaFrames.length).toBeGreaterThan(0);
      const [{at: ideaFrom}] = ideaFrames;
      expect(ideaFrom).toBeLessThan(0.3);
      expect(
        Math.max(...ideaFrames.map(({idea}) => idea.scale)),
      ).toBeGreaterThan(1.1);
      expect(ideaFrames.some(({idea}) => idea.scale === 1)).toBe(true);
      const {place: ideaPlace} = ideaFrames[0].idea;
      expect(ideaPlace!.x).toBeCloseTo(meX, 0);
      expect(ideaPlace!.y).toBeLessThan(meTop);
      // Four short rays, reaching out across and down from the dot
      const {
        idea: {rayCount, raysWidth, raysHeight},
      } = ideaFrames.find(({idea}) => idea.raysShown === 1)!;
      expect(rayCount).toBe(4);
      expect(raysWidth).toBeGreaterThan(20);
      expect(raysWidth).toBeLessThan(32);
      expect(raysHeight).toBeCloseTo(raysWidth, 0);
      expect(
        frames
          .filter(({at}) => at > 1.2 && at < 2)
          .every(({idea}) => idea.scale === 0),
      ).toBe(true);
      // a small sheet of paper shows where it was, and folds into a plane before it flies
      const {
        at: sheetAt,
        plane: {folded: sheetFolded, place: sheetPlace},
      } = firstFrame(frames, ({plane}) => plane.shown > 0.5);
      expect(sheetAt).toBeLessThan(1.2);
      expect(sheetFolded).toBe(false);
      expect(distance(sheetPlace!, ideaPlace!)).toBeLessThan(3);
      const takesOff = firstFrame(
        frames,
        ({plane: {shown, place}}) =>
          shown > 0.5 && distance(place!, sheetPlace!) > 2,
      );
      expect(firstFrame(frames, ({plane}) => plane.folded).at).toBeLessThan(
        takesOff.at,
      );

      // MO-2-2: the plane flies up along a curve, its nose following it
      const flight = frames.filter(
        ({at, plane}) =>
          at >= takesOff.at - FILM_STEP && at < ROUND_ONE && plane.shown > 0.5,
      );
      expect(Math.min(...flight.map(({plane}) => plane.place!.y))).toBeLessThan(
        trayBottom,
      );
      let headings = 0;
      flight.slice(1).forEach(({plane}, index) => {
        const {place: before} = flight[index].plane;
        const {place: now} = plane;
        const moved = Math.hypot(now!.x - before!.x, now!.y - before!.y);
        if (moved < 3) return;
        const heading =
          (Math.atan2(now!.y - before!.y, now!.x - before!.x) * 180) / Math.PI;
        const off = Math.abs(((heading - plane.tilt + 540) % 360) - 180);
        expect(off).toBeLessThan(25);
        headings += 1;
      });
      expect(headings).toBeGreaterThan(5);
      // It lands in the inbox, and turns into the top edge of a card above the tray's front
      const {plane: landing} = flight[flight.length - 1];
      expect(landing.place!.x).toBeGreaterThan(trayLeft);
      expect(landing.place!.x).toBeLessThan(trayRight);
      expect(Math.abs(landing.place!.y - trayTop)).toBeLessThan(12);
      const {at: landedAt, card: landedCard} = firstFrame(
        frames,
        ({cardInTray}) => cardInTray,
      );

      expect(landedAt - flight[flight.length - 1].at).toBeLessThan(0.4);
      // Its size in the tray, before it rises
      const trayWidth = Math.max(
        ...frames
          .filter(
            ({cardInTray, card}) =>
              cardInTray && card.place!.y === landedCard.place!.y,
          )
          .map(({card}) => card.width),
      );

      // While it rests in the tray, before it rises, the tray's front hides its lower part
      const resting = frames.filter(
        ({at, cardInTray, card}) =>
          cardInTray &&
          at >= landedAt &&
          at < ROUND_ONE &&
          card.place!.y === landedCard.place!.y,
      );
      expect(resting.length).toBeGreaterThan(5);
      for (const {card} of resting) expect(card.hiddenBelowTray).toBe(true);

      // MO-2-3: the card rises out of the tray, then settles on the desk, growing, and Claude shows beside it
      const onDesk = firstFrame(
        frames,
        ({card: {shown, place}}) =>
          shown === 1 && place!.top > inboxLabel.bottom,
        landedAt,
      );
      const rising = framesBetween(frames, landedAt, onDesk.at);
      expect(Math.min(...rising.map(({card}) => card.place!.y))).toBeLessThan(
        landedCard.place!.y - 5,
      );
      const fullWidth = Math.max(...frames.map(({card}) => card.width));
      const {
        at: settledAt,
        card: {place: deskPlace, width: deskWidth},
        claude: {place: claudeAtDesk},
      } = firstFrame(frames, ({card}) => card.width === fullWidth, onDesk.at);
      expect(deskPlace!.x).toBeCloseTo(trayX, 0);
      expect(deskPlace!.top).toBeGreaterThan(inboxLabel.bottom);
      expect(deskPlace!.bottom).toBeLessThan(meTop);
      expect(deskWidth).toBeGreaterThan(trayWidth * 2);
      // Out of the tray, nothing hides it
      expect(
        frames.find(({at}) => at === settledAt)!.card.hiddenBelowTray,
      ).toBe(false);
      const claudeShows = firstFrame(frames, ({claude}) => claude.shown === 1);
      expect(claudeShows.at).toBeLessThanOrEqual(settledAt);
      expect(claudeShows.at).toBeGreaterThan(landedAt);
      expect(claudeAtDesk!.left).toBeGreaterThan(deskPlace!.right);
      expect(claudeAtDesk!.y).toBeGreaterThan(deskPlace!.top);
      expect(claudeAtDesk!.y).toBeLessThan(deskPlace!.bottom);

      // MO-2-4: Claude writes NO. 043 from left to right, then puts the red tag on
      const writing = frames.filter(
        ({card}) => card.written > 0 && card.written < 1,
      );
      expect(writing.length).toBeGreaterThan(3);
      writing.slice(1).forEach(({card}, index) => {
        expect(card.written).toBeGreaterThanOrEqual(
          writing[index].card.written,
        );
      });
      expect(writing[0].at).toBeGreaterThanOrEqual(settledAt);
      const written = firstFrame(frames, ({card}) => card.written === 1);
      const {
        at: taggedAt,
        card: {place: taggedPlace, tagRed},
      } = firstFrame(frames, ({card}) => card.tagShown > 0.5);
      expect(tagRed).toBe(true);
      expect(taggedAt).toBeGreaterThanOrEqual(written.at);
      expect(distance(taggedPlace!, deskPlace!)).toBeLessThan(1);

      // MO-2-5: the card narrows into a spine as it moves into the gap, Claude going with it
      const leaves = firstFrame(
        frames,
        ({card}) => distance(card.place!, deskPlace!) > 1,
        taggedAt,
      );
      const {
        at: spineAt,
        spine: {tagShown: spineTagShown, tagRed: spineTagRed},
        card: {shown: cardShownAsSpine},
      } = firstFrame(frames, ({spine}) => spine.shown === 1);
      const moving = framesBetween(frames, leaves.at, spineAt).filter(
        ({card}) => card.shown > 0.5,
      );
      moving.slice(1).forEach(({card}, index) => {
        expect(card.width).toBeLessThanOrEqual(moving[index].card.width + 0.1);
      });
      const {card: lastMoving, claude: claudeFiling} =
        moving[moving.length - 1];
      expect(isWithin(lastMoving.place!, gapPlace, 1)).toBe(true);
      expect(claudeFiling.place!.x - claudeAtDesk!.x).toBeGreaterThan(150);
      expect(Math.abs(claudeFiling.place!.x - gapX)).toBeLessThan(20);
      // The spine stays there with its red tag, and Claude fades
      expect(spineTagShown).toBe(1);
      expect(spineTagRed).toBe(true);
      expect(cardShownAsSpine).toBe(0);
      const {at: claudeGoneAt, spine: spineAsClaudeGoes} = firstFrame(
        frames,
        ({claude}) => claude.shown === 0,
        spineAt,
      );
      expect(spineAsClaudeGoes.shown).toBe(1);

      // MO-2-6: the search box shows under me, and paper planes is typed into it
      const {at: searchAt, search: searchShown} = firstFrame(
        frames,
        ({search}) => search.shown === 1,
      );
      expect(searchAt).toBeGreaterThan(claudeGoneAt);
      expect(searchShown.place!.top).toBeGreaterThan(meBottom);
      const typing = frames.filter(
        ({search}) => search.typed > 0 && search.typed < 1,
      );
      expect(typing.length).toBeGreaterThan(3);
      expect(typing[0].at).toBeGreaterThanOrEqual(searchAt - 0.2);
      typing.slice(1).forEach(({search}, index) => {
        expect(search.typed).toBeGreaterThanOrEqual(typing[index].search.typed);
      });

      // MO-2-7: Claude comes back by the spine, and a red dashed outline lights around it
      const {
        at: claudeBackAt,
        claude: {place: claudeBySpine},
      } = firstFrame(frames, ({claude}) => claude.shown === 1, claudeGoneAt);
      expect(claudeBackAt).toBeGreaterThan(typing[0].at);
      expect(Math.abs(claudeBySpine!.x - gapX)).toBeLessThan(20);
      expect(claudeBySpine!.bottom).toBeLessThanOrEqual(gapTop);
      const {
        at: foundAtTime,
        spine: {shown: spineFoundShown, place: spineFoundPlace},
        found: foundOutline,
      } = firstFrame(frames, ({found}) => found.shown === 1);
      expect(foundAtTime).toBeGreaterThanOrEqual(claudeBackAt);
      expect(spineFoundShown).toBe(1);
      expect(isWithin(spineFoundPlace!, foundOutline.place!)).toBe(true);

      // MO-2-8: the spine turns back into the card, pulled out at a slant, leaving the gap dashed; Claude fades
      const {
        at: pulledAt,
        spine: spineAfter,
        gap: gapAfter,
        card: {place: cardPulled},
      } = firstFrame(
        frames,
        ({card: {shown, tilt}}) => shown === 1 && tilt < -5.9,
      );
      expect(pulledAt).toBeGreaterThan(foundAtTime);
      const pulling = framesBetween(frames, foundAtTime, pulledAt).filter(
        ({card}) => card.shown > 0.5,
      );
      expect(pulling.length).toBeGreaterThan(3);
      expect(pulling[0].card.width).toBeLessThan(20);
      // Back to the card's full size once pulled out
      expect(frames.find(({at}) => at === HOLDING)!.card.width).toBe(deskWidth);
      expect(spineAfter.shown).toBe(0);
      expect(gapAfter.outlineShown).toBe(1);
      // The gap is dashed only once the card is pulled out of it
      expect(
        frames.filter(
          ({at, gap: gapAt}) => at < foundAtTime && gapAt.outlineShown > 0,
        ),
      ).toEqual([]);
      expect(
        firstFrame(frames, ({claude}) => claude.shown === 0, claudeBackAt).at,
      ).toBeLessThanOrEqual(pulledAt);

      // MO-2-9: a red dot runs from the card along a dashed line back to me, and a red ring lights around me for half a second
      const back = frames.filter(({backDot}) => backDot.shown === 1);
      expect(back.length).toBeGreaterThan(3);
      const [{backDot: startsFrom}] = back;
      const {backDot: arrives} = back[back.length - 1];
      expect(back[0].at).toBeGreaterThanOrEqual(pulledAt - FILM_STEP);
      // It starts at the card's lower left corner
      expect(startsFrom.place!.x).toBeGreaterThan(cardPulled!.left - 5);
      expect(startsFrom.place!.x).toBeLessThan(cardPulled!.x);
      expect(startsFrom.place!.y).toBeGreaterThan(cardPulled!.y);
      expect(startsFrom.place!.y).toBeLessThan(cardPulled!.bottom + 5);
      expect(distance(arrives.place!, me)).toBeLessThan(meRight - meX + 10);
      // along the dashed line, which shows as it goes
      for (const {wayBack} of back.slice(Math.floor(back.length / 2))) {
        expect(wayBack.shown).toBe(1);
      }
      const ringShows = stretches(frames, ({ring}) => ring.shown > 0.5);
      expect(ringShows).toHaveLength(1);
      const [[ringFrom, ringTo]] = ringShows;
      expect(ringFrom - back[back.length - 1].at).toBeLessThan(0.3);
      expect(ringTo - ringFrom + FILM_STEP).toBeGreaterThan(0.35);
      expect(ringTo - ringFrom + FILM_STEP).toBeLessThan(0.75);
      expect(
        isWithin(me, frames.find(({at}) => at === ringFrom)!.ring.place!),
      ).toBe(true);
      // MO-2: the round, from the idea popping up to the ring, about 11 seconds
      expect(ringTo - ideaFrom).toBeGreaterThan(10.5);
      expect(ringTo - ideaFrom).toBeLessThan(12);

      // IL-4, MO-3: the last frame, held for two seconds
      const ringGone = firstFrame(frames, ({ring}) => ring.shown === 0, ringTo);
      const lastFrame = frames.find(({at}) => at === HOLDING)!;
      expectLastFrame(lastFrame);
      /** Whether a frame looks the same as the last frame, whenever it is */
      const sameAsHeld = (frame: IdeaLibraryFrame) =>
        JSON.stringify({...frame, at: 0}) ===
        JSON.stringify({...lastFrame, at: 0});
      const hold = stretches(
        framesBetween(frames, ringGone.at, FILM_LENGTH),
        sameAsHeld,
      );
      const [[holdFrom, holdTo]] = hold;
      expect(holdFrom - ringGone.at).toBeLessThan(0.2);
      expect(holdTo - holdFrom + FILM_STEP).toBeGreaterThan(1.6);
      expect(holdTo - holdFrom + FILM_STEP).toBeLessThan(2.3);
      // then everything that moved fades out together
      const {
        card: cardFading,
        search: searchFading,
        wayBack: wayFading,
        gap: gapFading,
      } = framesBetween(frames, holdTo, holdTo + 1).find(
        frame => !sameAsHeld(frame),
      )!;
      expect(cardFading.shown).toBeLessThan(1);
      expect(searchFading.shown).toBeLessThan(1);
      expect(wayFading.shown).toBeLessThan(1);
      expect(gapFading.outlineShown).toBeLessThan(1);
      // and the next round starts, about 14 seconds in all
      const startsOver = firstFrame(frames, ({idea}) => idea.scale > 0, 2);
      expect(startsOver.at).toBeGreaterThan(13);
      expect(startsOver.at).toBeLessThan(15);
      expectStartOfRound(
        frames.find(({at}) => at === startsOver.at - FILM_STEP)!,
      );
    });

    it('idea-library-drawing:MO-1 idea-library-drawing:MO-4 changing the theme while the drawing plays doesn’t stop it or start it over, and it plays the same in both themes, on this screen as on the other', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const svg = playingSvg();
      const momentsAt = async () => {
        const moments = [];
        for (const at of [1, 2.5, 4.6, 6.4, 9, HOLDING]) {
          moments.push(await momentAt(at));
        }
        await letPlay();
        return moments;
      };
      const inPaper = await momentsAt();
      svg.setCurrentTime(2);
      await expectPlaying();
      const before = playTime();
      await seal().click();
      await expect.poll(pageIsInk).toBe(true);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(before);
      expect(playTime()).toBeLessThan(before + 3);
      expect(await isRunning()).toBe(true);
      expect(await momentsAt()).toEqual(inPaper);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('idea-library-drawing:MO-5 idea-library-drawing:IL-4 idea-library-drawing:IL-4-1 idea-library-drawing:IL-4-2 idea-library-drawing:IL-4-3 idea-library-drawing:IL-4-4 under reduced motion the drawing shows its last frame, still: in the window, it doesn’t move', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(isDrawn(stillSvg())).toBe(true);
      expect(isDrawn(playingSvg())).toBe(false);
      const still = momentNow();
      expectLastFrame(still);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      await wait(SETTLE_MS);
      expect(playTime()).toBe(0);
      expect(isDrawn(stillSvg())).toBe(true);
      expect(momentNow()).toEqual(still);
    });
  });
});
