import type {Metadata} from 'next';
import {FIREWORKS_SHEET_PROPS} from '@/components/ui/fireworks/constants';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {PageChrome} from '@/components/site/page-shell/PageChrome';
import {SectionPlaceholder} from '@/components/site/sections/SectionPlaceholder';
import {classNames} from '@/components/ui/classNames';
import {ProductSection} from '@/components/site/product-section/ProductSection';
import {PRODUCT_TAGLINE, SECTION_CARDS} from '@/content/productSection';
import {SECTIONS, type Section, SectionId} from '@/content/sections';
import {PAGE_HEADING} from './constants';

/** The page lives at /v1 until every section is built (#7). */
export const metadata: Metadata = {robots: {index: false, follow: false}};

/** Mars Workbench has its content; the other sections are only a title for now. */
const renderSection = (section: Section) =>
  section.id === SectionId.Workbench ? (
    <ProductSection
      key={section.id}
      section={section}
      tagline={PRODUCT_TAGLINE}
      cards={SECTION_CARDS}
    />
  ) : (
    <SectionPlaceholder key={section.id} section={section} />
  );

export default function V1Page() {
  return (
    <>
      <Fireworks />
      <PageChrome sections={SECTIONS}>
        <main
          {...FIREWORKS_SHEET_PROPS}
          className={classNames(
            // The sheet: centred, above the fireworks
            'sheet-column relative z-1 mx-auto',
            // Brighter grained paper with a shadow on desktop; on a phone the page is one paper
            'paper-grain bg-sheet sheet:shadow-sheet max-sheet:bg-transparent max-sheet:bg-none',
          )}
        >
          <h1 className="sr-only">{PAGE_HEADING}</h1>
          {SECTIONS.map(renderSection)}
        </main>
      </PageChrome>
    </>
  );
}
