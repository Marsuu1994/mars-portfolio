import type {DisplayCase} from './displayCase';
import {Drawing} from './drawings';

/**
 * The Projects section of the home page: its tagline and its projects, each
 * shown in a display box (design/specs/projects-section.md).
 *
 * The tagline, and each project's title and description, are placeholders
 * until the owner writes them. Each project's picture is a concept sketch.
 */

/** The projects there are, in the order the section shows them */
export enum ProjectId {
  Portfolio = 'portfolio',
  DiaryToPaint = 'diary-to-paint',
  IdeaLibrary = 'idea-library',
  LetsCook = 'lets-cook',
}

export interface Project {
  id: ProjectId;
  /** The project's name on its box's seal strip */
  name: string;
  /** What the box tells about: one case for now */
  cases: readonly DisplayCase[];
}

export const PROJECTS_TAGLINE = 'Tagline placeholder';

const TITLE_PLACEHOLDER = 'Title placeholder';
const DESCRIPTION_PLACEHOLDER = 'Description placeholder';

export const PROJECTS: readonly Project[] = [
  {
    id: ProjectId.Portfolio,
    name: 'Mars Portfolio',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.Portfolio,
        drawingLabel:
          'This site: a sheet on a desk, with its header, a display box and the rail',
      },
    ],
  },
  {
    id: ProjectId.DiaryToPaint,
    name: 'Diary to Paint',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.Diary,
        drawingLabel: 'A diary page turned into a painting on an easel',
      },
    ],
  },
  {
    id: ProjectId.IdeaLibrary,
    name: 'Idea Library',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.IdeaLibrary,
        drawingLabel: 'A shelf of ideas, one card pulled out',
      },
    ],
  },
  {
    id: ProjectId.LetsCook,
    name: 'Lets Cook',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.LetsCook,
        drawingLabel:
          'A mini program where two people keep a private list of dishes, films and things to do',
      },
    ],
  },
];
