import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import type {Section} from '@/content/sections';

interface SectionPlaceholderProps {
  section: Section;
}

/** A section with only its title for now: as tall as its content, at least one window. */
export const SectionPlaceholder = ({
  section: {id, title},
}: SectionPlaceholderProps) => (
  <section
    id={id}
    className="flex min-h-svh items-center border-t border-hairline pt-24 pr-[max(16px,env(safe-area-inset-right,0px))] pb-16 pl-[max(16px,env(safe-area-inset-left,0px))] first-of-type:border-t-0 max-phone:pt-[90px] sheet:px-14"
  >
    {/* On a phone, clear of the rail */}
    <div className="w-full pr-8 sheet:pr-0">
      <h2
        {...FIREWORKS_AVOID_PROPS}
        className="m-0 text-[clamp(28px,5vw,48px)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-ink"
      >
        {title}
      </h2>
    </div>
  </section>
);
