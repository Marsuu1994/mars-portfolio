import type {CaseArticle} from './article';
import type {PageCase} from './displayCase';
import type {Drawing} from './drawings';
import {PRODUCT_ARTICLES} from './productArticles';
import {PRODUCT_CASES} from './productSection';
import {PROJECT_ARTICLES} from './projectArticles';
import {PROJECTS} from './projectsSection';
import {HOME_PATH, SectionId} from './sections';
import {WORK_ARTICLES} from './workArticles';
import {WORK_CASES} from './workSection';

/**
 * The case pages (design/specs/case-page.md): one article for each case in
 * the product section, the Projects section and the Work section, grouped by
 * the section the case is in.
 */

/** One case's page: what its head, its hero and its body show */
export interface CaseEntry {
  /** The name of the card or box the case is on, above the title */
  kicker: string;
  slug: string;
  href: string;
  title: string;
  /** The line under the title */
  lede: string;
  drawing: Drawing;
  drawingLabel: string;
  article: CaseArticle;
}

/** The cases of one section, each with its page */
export interface CaseCollection {
  section: SectionId;
  /** The header's way back to the section, after its arrow */
  backLabel: string;
  /** The heading over the other cases, at the end of an article */
  moreHeading: string;
  /** In the order the section shows them */
  entries: readonly CaseEntry[];
}

/** What a case's page shows, and where its links lead */
export interface CasePageContent {
  entry: CaseEntry;
  /** The section's other cases, in the order it shows them */
  others: readonly CaseEntry[];
  backLabel: string;
  moreHeading: string;
  /** The home page, where the brand leads */
  homeHref: string;
  /** The case's section on the home page, where the header's way back leads */
  sectionHref: string;
}

/** A case's entry: the article's own title and lede where it has them, else the case's */
const caseEntryOf = (
  kicker: string,
  {slug, href, title, description, drawing, drawingLabel}: PageCase,
  article: CaseArticle,
): CaseEntry => {
  const {title: articleTitle, lede: articleLede} = article;
  return {
    kicker,
    slug,
    href,
    title: articleTitle ?? title,
    lede: articleLede ?? description,
    drawing,
    drawingLabel,
    article,
  };
};

export const PRODUCT_CASE_PAGES: CaseCollection = {
  section: SectionId.Workbench,
  backLabel: 'Mars Workbench',
  moreHeading: 'More from Mars Workbench',
  entries: PRODUCT_CASES.map(({card, productCase}) =>
    caseEntryOf(card.name, productCase, PRODUCT_ARTICLES[productCase.slug]),
  ),
};

export const PROJECT_CASE_PAGES: CaseCollection = {
  section: SectionId.Projects,
  backLabel: 'Projects',
  moreHeading: 'More projects',
  entries: PROJECTS.flatMap(({name, cases}) =>
    cases.map(projectCase =>
      caseEntryOf(name, projectCase, PROJECT_ARTICLES[projectCase.slug]),
    ),
  ),
};

export const WORK_CASE_PAGES: CaseCollection = {
  section: SectionId.Work,
  backLabel: 'Work',
  moreHeading: 'More from my work',
  entries: WORK_CASES.flatMap(({name, cases}) =>
    cases.map(workCase =>
      caseEntryOf(name, workCase, WORK_ARTICLES[workCase.slug]),
    ),
  ),
};

/** A case's page in a section, by the last part of its address; none for an address that isn't a case's */
export const casePageOf = (
  {section, backLabel, moreHeading, entries}: CaseCollection,
  slug: string,
): CasePageContent | undefined => {
  const entry = entries.find(candidate => candidate.slug === slug);
  if (!entry) return undefined;
  return {
    entry,
    others: entries.filter(other => other !== entry),
    backLabel,
    moreHeading,
    homeHref: HOME_PATH,
    sectionHref: `${HOME_PATH}#${section}`,
  };
};
