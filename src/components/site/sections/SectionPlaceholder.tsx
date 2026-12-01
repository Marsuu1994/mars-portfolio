import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';
import {SectionTitle} from './SectionTitle';

interface SectionPlaceholderProps {
  section: Section;
}

/** A section with only its title for now: as tall as its content, at least one window. */
export const SectionPlaceholder = ({
  section: {id, title},
}: SectionPlaceholderProps) => (
  <section
    id={id}
    className={classNames(
      // At least one window tall, its title in the middle
      'flex min-h-svh items-center',
      // Room for the header above the title; wider margins on the sheet
      'pt-24 pb-16 gutter-4 max-phone:pt-[90px] sheet:px-14',
      // A hairline between sections
      'border-t border-hairline first-of-type:border-t-0',
    )}
  >
    {/* On a phone, clear of the rail */}
    <div className="w-full pr-8 sheet:pr-0">
      <SectionTitle title={title} />
    </div>
  </section>
);
