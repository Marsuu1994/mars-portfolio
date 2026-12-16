// Spec: design/specs/case-page.md
import {describe, expect, it} from 'vitest';
import {ArticleBlockKind} from './article';
import {
  type CaseCollection,
  PRODUCT_CASE_PAGES,
  PROJECT_CASE_PAGES,
  WORK_CASE_PAGES,
  casePageOf,
} from './casePages';
import {SECTION_CARDS} from './productSection';
import {PROJECTS} from './projectsSection';
import {WORK_CASES} from './workSection';

/** Each section's cases as its cards or boxes show them, in order, with its case pages */
const SECTIONS: readonly {
  collection: CaseCollection;
  cases: readonly {slug: string; title: string; description: string}[];
}[] = [
  {
    collection: PRODUCT_CASE_PAGES,
    cases: SECTION_CARDS.flatMap(({cases}) => cases),
  },
  {
    collection: PROJECT_CASE_PAGES,
    cases: PROJECTS.flatMap(({cases}) => cases),
  },
  {
    collection: WORK_CASE_PAGES,
    cases: WORK_CASES.flatMap(({cases}) => cases),
  },
];

describe('the case pages', () => {
  it('case-page:ART-6 every case in the product section, Projects and Work has its page, each with an article of its own', () => {
    expect(SECTIONS.map(({cases}) => cases.length)).toEqual([4, 4, 3]);
    const bodies = SECTIONS.flatMap(({collection, cases}) => {
      const shown = cases.map(({slug}) => {
        const casePage = casePageOf(collection, slug);
        if (!casePage) throw new Error(`No page for ${slug}`);
        const {body} = casePage.entry.article;
        expect(
          body.filter(({kind}) => kind === ArticleBlockKind.Paragraph).length,
        ).toBeGreaterThan(3);
        return body;
      });
      // An address that isn't a case's has no page
      expect(casePageOf(collection, 'not-a-case')).toBeUndefined();
      return shown;
    });
    expect(new Set(bodies).size).toBe(11);
  });

  it('case-page:ART-7 case-page:ART-7-1 case-page:ART-7-2 a product case and a project take their card or box title and description; a work case has a title and a lede of its own', () => {
    const [products, projects, {collection: workPages, cases: workCases}] =
      SECTIONS;
    for (const {collection, cases} of [products, projects]) {
      for (const {slug, title, description} of cases) {
        const {
          entry: {title: shownTitle, lede},
        } = casePageOf(collection, slug)!;
        expect([shownTitle, lede]).toEqual([title, description]);
      }
    }
    for (const {slug, title, description} of workCases) {
      const {
        entry: {
          title: shownTitle,
          lede,
          article: {title: articleTitle, lede: articleLede},
        },
      } = casePageOf(workPages, slug)!;
      expect(articleTitle).toBeDefined();
      expect(articleLede).toBeDefined();
      expect([shownTitle, lede]).toEqual([articleTitle, articleLede]);
      expect(shownTitle).not.toBe(title);
      expect(lede).not.toBe(description);
    }
  });

  it('case-page:MORE-1 the other cases come in the order their section shows them', () => {
    for (const {collection} of SECTIONS) {
      const {entries} = collection;
      for (const entry of entries) {
        const others = casePageOf(collection, entry.slug)?.others;
        expect(others).toEqual(entries.filter(other => other !== entry));
      }
    }
    expect(SECTIONS.map(({collection}) => collection.entries.length)).toEqual([
      4, 4, 3,
    ]);
  });
});
