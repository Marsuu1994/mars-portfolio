import {classNames} from '@/components/ui/classNames';
import type {SectionCard} from '@/content/productSection';
import type {Section} from '@/content/sections';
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
 * placeholder and the four section cards, from top to bottom.
 */
export const ProductSection = ({
  section: {id, title},
  tagline,
  cards,
}: ProductSectionProps) => (
  <section
    id={id}
    className={classNames(
      // Room for the header above the title; wider margins on the sheet
      'pt-24 pb-[72px] gutter-4 max-sheet:pb-16 max-phone:pt-[82px] sheet:px-14',
      // A hairline between sections
      'border-t border-hairline first-of-type:border-t-0',
    )}
  >
    {/* On a phone, clear of the rail, which would sit on the cards' peeks */}
    <div className="flex flex-col gap-5 pr-8 sheet:pr-0">
      <header>
        <SectionTitle title={title} />
        <p className="mt-1.5 mb-0 text-[15px] leading-[1.4] text-ink-muted">
          {tagline}
        </p>
      </header>
      <DemoPlaceholder />
      <SectionCards cards={cards} />
    </div>
  </section>
);
