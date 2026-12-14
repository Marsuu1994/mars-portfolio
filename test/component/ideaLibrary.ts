/**
 * Helpers for the Ideas Library drawing's component tests: find the drawing
 * on the home page, in the Ideas Library box, and play, read and film it with
 * the helpers every moving drawing shares (`movingDrawing.ts`).
 */
import {type IdeaLibraryMoment, readIdeaLibrary} from '../ideaLibrary';
import {boxParts} from './displayBox';
import {type FilmFrameOf, movingDrawing} from './movingDrawing';

/** The box whose picture the drawing is */
export const IDEA_LIBRARY = 'Ideas Library';

/** The Ideas Library box's picture: the drawing's place */
export const drawingPlace = () => boxParts(IDEA_LIBRARY)[1];

export const {
  playingSvg,
  stillSvg,
  momentNow,
  playTime,
  isRunning,
  holdAt,
  letPlay,
  showShareOfDrawing,
  shareInWindow,
  expectPlaying,
  expectPaused,
  filmDrawing,
} = movingDrawing(drawingPlace, readIdeaLibrary);

/** One moment of a film: its time, and the drawing as it is then */
export type IdeaLibraryFrame = FilmFrameOf<IdeaLibraryMoment>;
