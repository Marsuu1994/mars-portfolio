// Spec: design/specs/product-case-page.md
import {describe, expect, it} from 'vitest';
import {ArticleBlockKind} from './article';
import {productCasePageOf} from './productCasePage';
import {PRODUCT_CASES, SECTION_CARDS} from './productSection';

describe('the product case pages', () => {
  it('product-case-page:ART-6 every case in the product section has its page, each with an article of its own', () => {
    const cases = SECTION_CARDS.flatMap(({cases: cardCases}) => cardCases);
    expect(cases).toHaveLength(4);
    const bodies = cases.map(({slug, title}) => {
      const casePage = productCasePageOf(slug);
      if (!casePage) throw new Error(`No page for ${slug}`);
      const {entry, article} = casePage;
      expect(entry.productCase.title).toBe(title);
      const {body} = article;
      expect(
        body.filter(({kind}) => kind === ArticleBlockKind.Paragraph).length,
      ).toBeGreaterThan(3);
      return body;
    });
    expect(new Set(bodies).size).toBe(cases.length);
    // An address that isn't a case's has no page
    expect(productCasePageOf('not-a-case')).toBeUndefined();
  });

  it('product-case-page:MORE-1 the other three cases come in the order the product section shows them', () => {
    for (const entry of PRODUCT_CASES) {
      const others = productCasePageOf(entry.productCase.slug)?.others;
      expect(others).toEqual(PRODUCT_CASES.filter(other => other !== entry));
      expect(others).toHaveLength(3);
    }
  });
});
