import type {SectionCard} from '@/content/productSection';
import type {Section} from '@/content/sections';
import {SectionShell} from '../sections/SectionShell';
import {SectionTitle} from '../sections/SectionTitle';
import {DemoPlaceholder} from './DemoPlaceholder';
import {SectionCards} from './SectionCards';

interface ProductSectionProps {
  section: Section;
  tagline: string;
  cards: readonly SectionCard[];
}

/**
 * The product section, Mars Workbench: its title, its tagline, the demo's
 * placeholder and the four section cards, from top to bottom. On a phone its
 * content keeps clear of the rail, which would sit on the cards' peeks.
 */
export const ProductSection = ({
  section,
  tagline,
  cards,
}: ProductSectionProps) => (
  <SectionShell
    section={section}
    // Room for the header above the title, and for the next section below
    className="pt-24 pb-[72px] max-sheet:pb-16 max-phone:pt-[82px]"
    contentClassName="flex flex-col gap-5"
  >
    <header>
      <SectionTitle section={section} />
      <p className="mt-1.5 mb-0 text-[15px] leading-[1.4] text-ink-muted">
        {tagline}
      </p>
    </header>
    <DemoPlaceholder />
    <SectionCards cards={cards} />
  </SectionShell>
);
