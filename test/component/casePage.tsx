/**
 * Helpers for a case page's component tests: render a case's page as its
 * route does, and find its parts the way a reader does.
 */
import {page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {CasePage} from '@/components/site/case-page/CasePage';
import {CASE_BRAND_LABEL} from '@/components/site/case-page/constants';
import {
  type CaseCollection,
  PRODUCT_CASE_PAGES,
  casePageOf as sectionCasePageOf,
} from '@/content/casePages';

/** What a case's page shows, as its route reads it: a product case's, unless another section is named */
export const casePageOf = (
  slug: string,
  collection: CaseCollection = PRODUCT_CASE_PAGES,
) => {
  const casePage = sectionCasePageOf(collection, slug);
  if (!casePage) throw new Error(`No page for ${slug}`);
  return casePage;
};

export const renderCasePage = (
  slug: string,
  collection: CaseCollection = PRODUCT_CASE_PAGES,
) => render(<CasePage {...casePageOf(slug, collection)} />);

export const caseBrand = () => page.getByRole('link', {name: CASE_BRAND_LABEL});
/** The header's way back to the case's section: its arrow is only drawn, so its name is the words */
export const backToSection = (label: string) =>
  page.getByRole('banner').getByRole('link', {name: label, exact: true});
export const article = () => page.getByRole('article').element() as HTMLElement;
export const articleTitle = () => page.getByRole('heading', {level: 1});
/** The article's head: its card's or box's name, title, lede and byline */
export const articleHead = () =>
  articleTitle().element().parentElement as HTMLElement;
/** The hero: the first figure in the article */
export const hero = () => article().querySelector('figure') as HTMLElement;
/** The body: what follows the hero in the article */
export const articleBody = () => hero().nextElementSibling as HTMLElement;
/** More cases, by its heading */
export const moreCases = (heading: string) =>
  page.getByRole('navigation', {name: heading, exact: true});
/** The links to the other cases, in order */
export const moreCaseLinks = (heading: string) =>
  moreCases(heading).getByRole('link').elements() as HTMLAnchorElement[];
