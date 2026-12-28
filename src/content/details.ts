import type {Article} from './article';
import {articleOf} from './articles';
import type {DisplayCase} from './displayCase';
import {SECTION_CARDS} from './productSection';
import {PROJECTS} from './projectsSection';
import {SectionId} from './sections';
import {WORK_STAGES, type WorkCaseId} from './workSection';

/**
 * The detail pages (design/specs/details-page.md): one page at
 * `/details/<slug>` for each case a display box shows. The cases come from
 * the product section, Projects and Work, grouped by the section their box is
 * in. Each page is
 * built from its case's content alone, so the content can later move to a
 * backend as it is.
 */

/** Where every detail page lives */
export const DETAILS_PATH = '/details';

/** A case's detail page's address: `/details/risk-dashboard` */
export const detailHref = (slug: string) => `${DETAILS_PATH}/${slug}`;

/** One case's detail page: the case, and the name of the box it is in */
export interface DetailEntry {
  /** The name of the case's box, as its seal strip shows it without a stage: the eyebrow over the title */
  boxName: string;
  displayCase: DisplayCase;
  /** For a Work case, its stage, whose box is as wide as the stage makes it */
  stage?: WorkCaseId;
}

/** The detail pages of one section's boxes */
export interface DetailGroup {
  section: SectionId;
  /** The section's name on the way back, after its arrow */
  backLabel: string;
  /** The heading over the section's other cases, at the end of a page */
  moreHeading: string;
  /** In the order the section shows them */
  entries: readonly DetailEntry[];
}

/** Each box's cases, with the box's name */
const entriesOf = (
  boxes: readonly {name: string; cases: readonly DisplayCase[]}[],
): DetailEntry[] =>
  boxes.flatMap(({name, cases}) =>
    cases.map(displayCase => ({boxName: name, displayCase})),
  );

/** Each Work stage's cases, with the stage's box name and the stage */
const workEntries = (): DetailEntry[] =>
  WORK_STAGES.flatMap(({id, name, cases}) =>
    cases.map(displayCase => ({boxName: name, displayCase, stage: id})),
  );

export const DETAIL_GROUPS: readonly DetailGroup[] = [
  {
    section: SectionId.Workbench,
    backLabel: 'Mars Workbench',
    moreHeading: 'More from Mars Workbench',
    entries: entriesOf(SECTION_CARDS),
  },
  {
    section: SectionId.Projects,
    backLabel: 'Projects',
    moreHeading: 'More from my projects',
    entries: entriesOf(PROJECTS),
  },
  {
    section: SectionId.Work,
    backLabel: 'Work',
    moreHeading: 'More from my work',
    entries: workEntries(),
  },
];

/** Every detail page's slug, in the order the home page shows their boxes */
export const DETAIL_SLUGS: readonly string[] = DETAIL_GROUPS.flatMap(
  ({entries}) => entries.map(({displayCase: {slug}}) => slug),
);

/** What a detail page shows, and where its links lead */
export interface DetailPageContent {
  entry: DetailEntry;
  /** The case's article, once it is written */
  article?: Article;
  /** The section's other cases, in the order it shows them */
  others: readonly DetailEntry[];
  /** The case's section, where the way back leads */
  section: SectionId;
  backLabel: string;
  moreHeading: string;
}

/** A detail page by its slug; none for a slug no case has */
export const detailPageOf = (slug: string): DetailPageContent | undefined => {
  for (const {section, backLabel, moreHeading, entries} of DETAIL_GROUPS) {
    const entry = entries.find(({displayCase}) => displayCase.slug === slug);
    if (entry)
      return {
        entry,
        article: articleOf(slug),
        others: entries.filter(other => other !== entry),
        section,
        backLabel,
        moreHeading,
      };
  }
  return undefined;
};
