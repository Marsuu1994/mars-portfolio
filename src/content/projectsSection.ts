import {type DisplayCase, type PageCase, pageCaseOf} from './displayCase';
import {Drawing} from './drawings';
import {SectionId} from './sections';

/**
 * The Projects section of the home page: its tagline and its projects, each
 * shown in a display box (design/specs/projects-section.md).
 *
 * The tagline is a placeholder until the owner writes it. A project's title,
 * description and drawing are the owner's. Each project has a page of its
 * own, its article (design/specs/case-page.md), whose body is in
 * `projectArticles.ts`.
 */

/** The projects there are, in the order the section shows them */
export enum ProjectId {
  Portfolio = 'portfolio',
  DiaryToPaint = 'diary-to-paint',
  IdeaLibrary = 'idea-library',
  LetsCook = 'lets-cook',
}

/** A project's case, with its page's address: the project's id */
const projectCase = (
  id: ProjectId,
  displayCase: DisplayCase,
): PageCase<ProjectId> => pageCaseOf(SectionId.Projects, id, displayCase);

export interface Project {
  id: ProjectId;
  /** The project's name: its box's name, and the start of its seal strip */
  name: string;
  /** How far the project has come, such as v0, when the owner names it: on the seal strip after the name */
  stage?: string;
  /** What the box tells about: one case for now */
  cases: readonly PageCase<ProjectId>[];
}

export const PROJECTS_TAGLINE = 'Tagline placeholder';

export const PROJECTS: readonly Project[] = [
  {
    id: ProjectId.Portfolio,
    name: 'Mars Portfolio',
    cases: [
      projectCase(ProjectId.Portfolio, {
        title: 'A museum of my own work',
        description:
          'A digital museum of Mars and his work, where the curator, the artist and the exhibit are one person.',
        drawing: Drawing.Portfolio,
        drawingLabel:
          'This site: a sheet on a desk, with its header, a display box and the rail',
      }),
    ],
  },
  {
    id: ProjectId.DiaryToPaint,
    name: 'Diary to Paint',
    stage: 'v0',
    cases: [
      projectCase(ProjectId.DiaryToPaint, {
        title: 'Painting what I wrote down',
        description:
          'Pulls the emotions and imagery out of what I wrote, and an image model paints them in my taste.',
        drawing: Drawing.DiaryToPaint,
        drawingLabel:
          'A diary page from Oct 10 2026, scribbled over but for three phrases, reach outward, a hug for you and do one thing at a time, with an arrow to the painting made from it, hung like a scroll',
      }),
    ],
  },
  {
    id: ProjectId.IdeaLibrary,
    name: 'Ideas Library',
    stage: 'design phase',
    cases: [
      projectCase(ProjectId.IdeaLibrary, {
        title: 'Catching ideas before they fly',
        description:
          'I send each passing idea off like a paper plane. An agent sorts them, until the shelves look like me.',
        drawing: Drawing.IdeaLibrary,
        drawingLabel:
          'An idea pops up over my head, folds into a paper plane and flies into the inbox; Claude takes it out, numbers it NO. 043, tags it and shelves it on a bookcase of ideas, and when I search paper planes the card is pulled out and comes back to me',
      }),
    ],
  },
  {
    id: ProjectId.LetsCook,
    name: 'Lets Cook',
    stage: 'design phase',
    cases: [
      projectCase(ProjectId.LetsCook, {
        title: 'Cooking up a life together',
        description:
          'A private list of dishes, films and plans for us two, and the place my wife writes her first code.',
        drawing: Drawing.LetsCook,
        drawingLabel:
          'A mini program where two people keep a private list of dishes, films and things to do',
      }),
    ],
  },
];
