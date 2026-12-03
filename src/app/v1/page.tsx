import type {Metadata} from 'next';
import {FIREWORKS_SHEET_PROPS} from '@/components/ui/fireworks/constants';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {PageChrome} from '@/components/site/page-shell/PageChrome';
import {ProjectsSection} from '@/components/site/projects-section/ProjectsSection';
import {classNames} from '@/components/ui/classNames';
import {ProductSection} from '@/components/site/product-section/ProductSection';
import {ContactSection} from '@/components/site/contact-section/ContactSection';
import {WorkSection} from '@/components/site/work-section/WorkSection';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {WORK_CASES, WORK_TAGLINE} from '@/content/workSection';
import {PROJECTS, PROJECTS_TAGLINE} from '@/content/projectsSection';
import {CONTACT_LINES, CONTACT_TAGLINE} from '@/content/contactSection';
import {
  PRODUCT_DEMO,
  PRODUCT_TAGLINE,
  SECTION_CARDS,
} from '@/content/productSection';
import {SECTIONS, type Section, SectionId} from '@/content/sections';
import {AboutSection} from '@/components/site/about-section/AboutSection';
import {ABOUT_NAME, ABOUT_PUNCHLINE, ROLE_WORDS} from '@/content/aboutSection';

/** The page lives at /v1 until every section is built (#7). */
export const metadata: Metadata = {robots: {index: false, follow: false}};

/** Each section, with its content. */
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
          demo={PRODUCT_DEMO}
          cards={SECTION_CARDS}
        />
      );
    case SectionId.Work:
      return (
        <WorkSection
          key={section.id}
          section={section}
          tagline={WORK_TAGLINE}
          cases={WORK_CASES}
        />
      );
    case SectionId.Contact:
      return (
        <ContactSection
          key={section.id}
          section={section}
          tagline={CONTACT_TAGLINE}
          lines={CONTACT_LINES}
        />
      );
    case SectionId.Projects:
      return (
        <ProjectsSection
          key={section.id}
          section={section}
          tagline={PROJECTS_TAGLINE}
          projects={PROJECTS}
        />
      );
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
          {/* The one Coming soon banner every display box on the page shares */}
          <ComingSoonBanner>{SECTIONS.map(renderSection)}</ComingSoonBanner>
        </main>
      </PageChrome>
    </>
  );
}
