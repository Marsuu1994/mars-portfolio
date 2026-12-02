import type {Metadata} from 'next';
import {FIREWORKS_SHEET_PROPS} from '@/components/ui/fireworks/constants';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {PageChrome} from '@/components/site/page-shell/PageChrome';
import {SectionPlaceholder} from '@/components/site/sections/SectionPlaceholder';
import {classNames} from '@/components/ui/classNames';
import {ProductSection} from '@/components/site/product-section/ProductSection';
import {PRODUCT_TAGLINE, SECTION_CARDS} from '@/content/productSection';
import {SECTIONS, type Section, SectionId} from '@/content/sections';
import {AboutSection} from '@/components/site/about-section/AboutSection';
import {ABOUT_NAME, ABOUT_PUNCHLINE, ROLE_WORDS} from '@/content/aboutSection';

/** The page lives at /v1 until every section is built (#7). */
export const metadata: Metadata = {robots: {index: false, follow: false}};

/** About and Mars Workbench have their content; the other sections are only a title for now. */
const renderSection = (section: Section) => {
  switch (section.id) {
    case SectionId.About:
      return (
        <AboutSection
          key={section.id}
          section={section}
          name={ABOUT_NAME}
          punchline={ABOUT_PUNCHLINE}
          roleWords={ROLE_WORDS}
        />
      );
    case SectionId.Workbench:
      return (
        <ProductSection
          key={section.id}
          section={section}
          tagline={PRODUCT_TAGLINE}
          cards={SECTION_CARDS}
        />
      );
    case SectionId.Projects:
    case SectionId.Work:
    case SectionId.Contact:
      return <SectionPlaceholder key={section.id} section={section} />;
    default: {
      const unhandled: never = section.id;
      throw new Error(`No section for ${String(unhandled)}`);
    }
  }
};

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
          {SECTIONS.map(renderSection)}
        </main>
      </PageChrome>
    </>
  );
}
