import type {ProductDemo, SectionCard} from '@/content/productSection';
import type {Section} from '@/content/sections';
import {SectionShell} from '../sections/SectionShell';
import {SectionHeading} from '../sections/SectionHeading';
import {Demo} from './demo/Demo';
import {SectionCards} from './SectionCards';

interface ProductSectionProps {
  section: Section;
  tagline: string;
  demo: ProductDemo;
  cards: readonly SectionCard[];
}

/**
 * The product section, Mars Workbench: its title, its tagline, the demo
 * video with its caption, and the four section cards, from top to bottom. The folder's
 * README maps its components.
 */
export const ProductSection = ({
  section,
  tagline,
  demo,
  cards,
}: ProductSectionProps) => (
  <SectionShell
    section={section}
    // Room for the header above the title, and for the next section below
    className="pt-24 pb-[72px] max-sheet:pb-16 max-phone:pt-[82px]"
    contentClassName="flex flex-col gap-5"
  >
    <SectionHeading section={section} tagline={tagline} />
    <Demo demo={demo} />
    <SectionCards cards={cards} />
  </SectionShell>
);
