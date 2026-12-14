import type {DisplayCase} from './displayCase';
import {Drawing} from './drawings';

/**
 * The Work section of the home page: its tagline and its three cases
 * (design/specs/work-section.md).
 *
 * Each case's title and description are placeholders until the owner writes
 * them. The case names are real; the words drawn in each figure live with the
 * figure.
 */

/** The three cases, in the order the section shows them: an app, its systems, a platform */
export enum WorkCaseId {
  App = 'app',
  Systems = 'systems',
  Platform = 'platform',
}

export interface WorkCase {
  id: WorkCaseId;
  /** The case's name on its box's seal strip */
  name: string;
  /** What the box tells about: one case for now */
  cases: readonly DisplayCase[];
}

export const WORK_TAGLINE =
  'Selected highlights from my previous work, from one app to the platform';

const TITLE_PLACEHOLDER = 'Title placeholder';
const DESCRIPTION_PLACEHOLDER = 'Description placeholder';

export const WORK_CASES: readonly WorkCase[] = [
  {
    id: WorkCaseId.App,
    name: 'App - Jarvis',
    cases: [
      {
        title: 'Legacy, revived',
        description:
          'Untangled a haunted graveyard into something easy to work with, through an incremental migration framework.',
        drawing: Drawing.Jarvis,
        drawingLabel:
          'Before: ten-plus nested layers. After: a flat tree migrated from the leaves up',
      },
    ],
  },
  {
    id: WorkCaseId.Systems,
    name: 'Systems - Email V2 Migration',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.Email,
        drawingLabel:
          'Before: an email flow spread across repos with no owner. After: one path and one schema',
      },
    ],
  },
  {
    id: WorkCaseId.Platform,
    name: 'Platform - Chase Commerce Center',
    cases: [
      {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.CommerceCenter,
        drawingLabel:
          'One shell that loads each part at runtime per merchant entitlement',
      },
    ],
  },
];
