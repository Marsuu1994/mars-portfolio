import {PRODUCT_ARTICLES, type ProductArticle} from './productArticles';
import {PRODUCT_CASES, type ProductCaseEntry} from './productSection';
import {HOME_PATH, SectionId} from './sections';

/** What a product case's page shows, and where its links lead */
export interface ProductCasePage {
  entry: ProductCaseEntry;
  article: ProductArticle;
  /** The other cases, in the order the product section shows them */
  others: readonly ProductCaseEntry[];
  /** The home page, where the brand leads */
  homeHref: string;
  /** The product section on the home page, where the header's way back leads */
  sectionHref: string;
}

/** A product case's page, by the last part of its address; none for an address that isn't a case's */
export const productCasePageOf = (
  slug: string,
): ProductCasePage | undefined => {
  const entry = PRODUCT_CASES.find(
    ({productCase}) => productCase.slug === slug,
  );
  if (!entry) return undefined;
  return {
    entry,
    article: PRODUCT_ARTICLES[entry.productCase.slug],
    others: PRODUCT_CASES.filter(other => other !== entry),
    homeHref: HOME_PATH,
    sectionHref: `${HOME_PATH}#${SectionId.Workbench}`,
  };
};
