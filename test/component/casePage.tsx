/**
 * Helpers for a product case page's component tests: render a case's page as
 * its route does, and find its parts the way a reader does.
 */
import {page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {CasePage} from '@/components/site/case-page/CasePage';
import {
  BACK_TO_SECTION_LABEL,
  CASE_BRAND_LABEL,
  MORE_CASES_HEADING,
} from '@/components/site/case-page/constants';
import {productCasePageOf} from '@/content/productCasePage';
import {ProductCaseSlug} from '@/content/productSection';

/** What a case's page shows, as its route reads it */
export const casePageOf = (slug: ProductCaseSlug) => {
  const casePage = productCasePageOf(slug);
  if (!casePage) throw new Error(`No page for ${slug}`);
  return casePage;
};

export const renderCasePage = (slug: ProductCaseSlug) =>
  render(<CasePage {...casePageOf(slug)} />);

export const caseBrand = () => page.getByRole('link', {name: CASE_BRAND_LABEL});
/** The header's way back to the product section: its arrow is only drawn, so its name is the words */
export const backToSection = () =>
  page.getByRole('banner').getByRole('link', {name: BACK_TO_SECTION_LABEL});
export const article = () => page.getByRole('article').element() as HTMLElement;
export const articleTitle = () => page.getByRole('heading', {level: 1});
/** The article's head: its card's name, title, lede and byline */
export const articleHead = () =>
  articleTitle().element().parentElement as HTMLElement;
/** The hero: the first figure in the article */
export const hero = () => article().querySelector('figure') as HTMLElement;
/** The body: what follows the hero in the article */
export const articleBody = () => hero().nextElementSibling as HTMLElement;
export const moreCases = () =>
  page.getByRole('navigation', {name: MORE_CASES_HEADING});
/** The links to the other cases, in order */
export const moreCaseLinks = () =>
  moreCases().getByRole('link').elements() as HTMLAnchorElement[];
