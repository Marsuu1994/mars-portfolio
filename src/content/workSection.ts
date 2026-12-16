import {type DisplayCase, type PageCase, pageCaseOf} from './displayCase';
import {Drawing} from './drawings';
import {SectionId} from './sections';

/**
 * The Work section of the home page: its tagline and its three cases
 * (design/specs/work-section.md).
 *
 * The tagline, and each case's title and description, are placeholders until
 * the owner writes them. The case names are real; the words drawn in each
 * figure live with the figure. Each case has a page of its own, its article
 * (design/specs/case-page.md), whose body is in `workArticles.ts`.
 */

/** The three cases, in the order the section shows them: an app, its systems, a platform */
export enum WorkCaseId {
  App = 'app',
  Systems = 'systems',
  Platform = 'platform',
}

/** Each work case's page, by the last part of its address */
export enum WorkCaseSlug {
  Jarvis = 'jarvis',
  Email = 'email-v2-migration',
  CommerceCenter = 'chase-commerce-center',
}

/** A work case, with its page's address */
const workCase = (
  slug: WorkCaseSlug,
  displayCase: DisplayCase,
): PageCase<WorkCaseSlug> => pageCaseOf(SectionId.Work, slug, displayCase);

export interface WorkCase {
  id: WorkCaseId;
  /** The case's name on its box's seal strip */
  name: string;
  /** What the box tells about: one case for now */
  cases: readonly PageCase<WorkCaseSlug>[];
}

export const WORK_TAGLINE = 'Tagline placeholder';

const TITLE_PLACEHOLDER = 'Title placeholder';
const DESCRIPTION_PLACEHOLDER = 'Description placeholder';

export const WORK_CASES: readonly WorkCase[] = [
  {
    id: WorkCaseId.App,
    name: 'App - Jarvis',
    cases: [
      workCase(WorkCaseSlug.Jarvis, {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.Jarvis,
        drawingLabel:
          'Before: ten-plus nested layers. After: a flat tree migrated from the leaves up',
      }),
    ],
  },
  {
    id: WorkCaseId.Systems,
    name: 'Systems - Email V2 Migration',
    cases: [
      workCase(WorkCaseSlug.Email, {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.Email,
        drawingLabel:
          'Before: an email flow spread across repos with no owner. After: one path and one schema',
      }),
    ],
  },
  {
    id: WorkCaseId.Platform,
    name: 'Platform - Chase Commerce Center',
    cases: [
      workCase(WorkCaseSlug.CommerceCenter, {
        title: TITLE_PLACEHOLDER,
        description: DESCRIPTION_PLACEHOLDER,
        drawing: Drawing.CommerceCenter,
        drawingLabel:
          'One shell that loads each part at runtime per merchant entitlement',
      }),
    ],
  },
];
