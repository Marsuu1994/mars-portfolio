import {Drawing} from './drawings';

/**
 * The Work section of the home page: its tagline and its three cases
 * (design/specs/work-section.md).
 *
 * The tagline, and each case's title and description, are placeholders until
 * the owner writes them. The case names are real; the words drawn in each
 * figure live with the figure.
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
  title: string;
  /** Any length: the box cuts it at two lines */
  description: string;
  /** The case's complexity figure */
  drawing: Drawing;
  /** What the case's complexity figure shows, for a reader who can't see it */
  figureLabel: string;
}

export const WORK_TAGLINE = 'Tagline placeholder';

const TITLE_PLACEHOLDER = 'Title placeholder';
const DESCRIPTION_PLACEHOLDER = 'Description placeholder';

export const WORK_CASES: readonly WorkCase[] = [
  {
    id: WorkCaseId.App,
    name: 'App - Jarvis',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    drawing: Drawing.Jarvis,
    figureLabel:
      'Before: ten-plus nested layers. After: a flat tree migrated from the leaves up',
  },
  {
    id: WorkCaseId.Systems,
    name: 'Systems - Email V2 Migration',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    drawing: Drawing.Email,
    figureLabel:
      'Before: an email flow spread across repos with no owner. After: one path and one schema',
  },
  {
    id: WorkCaseId.Platform,
    name: 'Platform - Chase Commerce Center',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    drawing: Drawing.CommerceCenter,
    figureLabel:
      'One shell that loads each part at runtime per merchant entitlement',
  },
];
