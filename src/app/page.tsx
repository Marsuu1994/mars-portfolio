import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {PageChrome} from '@/components/site/page-shell/PageChrome';
import {ProjectsSection} from '@/components/site/projects-section/ProjectsSection';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import {ProductSection} from '@/components/site/product-section/ProductSection';
import {ContactSection} from '@/components/site/contact-section/ContactSection';
import {WorkSection} from '@/components/site/work-section/WorkSection';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {ForgetSpotOnRestore} from '@/components/ui/spot-left/ForgetSpotOnRestore';
import {OpenAtSpotLeft} from '@/components/ui/spot-left/OpenAtSpotLeft';
import {
  EARLIER_JOBS,
  EARLIER_LABEL,
  WORK_EMPLOYER,
  WORK_STAGES,
  WORK_TAGLINE,
} from '@/content/workSection';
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
          employer={WORK_EMPLOYER}
          tagline={WORK_TAGLINE}
          stages={WORK_STAGES}
          earlierLabel={EARLIER_LABEL}
          earlierJobs={EARLIER_JOBS}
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

export default function HomePage() {
  return (
    <>
      {/* The browser's Back restoring the page forgets the spot left */}
      <ForgetSpotOnRestore />
      <Fireworks />
      <PageChrome sections={SECTIONS}>
        <Sheet>
          {/* The one Coming soon banner every display box on the page shares */}
          <ComingSoonBanner>{SECTIONS.map(renderSection)}</ComingSoonBanner>
        </Sheet>
      </PageChrome>
      {/* Back from a detail page: open where the reader left, before the
          first paint; it comes last so the page above it is laid out */}
      <OpenAtSpotLeft />
    </>
  );
}
