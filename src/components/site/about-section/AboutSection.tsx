import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {classNames} from '@/components/ui/classNames';
import type {RoleWord} from '@/content/aboutSection';
import type {Section} from '@/content/sections';
import {SectionShell} from '../sections/SectionShell';
import {monocraftFont} from './monocraftFont';
import {RoleWords} from './RoleWords';

interface AboutSectionProps {
  section: Section;
  name: string;
  punchline: string;
  roleWords: readonly RoleWord[];
}

/**
 * About, the first section: the name, which is the page's heading, the
 * punchline and the role words, centred, with no section title. It is three
 * fifths of the window tall, its content in the middle of the space below
 * the header.
 */
export const AboutSection = ({
  section,
  name,
  punchline,
  roleWords,
}: AboutSectionProps) => (
  <SectionShell
    section={section}
    className={classNames(
      monocraftFont.variable,
      // Three fifths of the window; the header's height on top, so the content centres below it
      'flex min-h-[60svh] items-center pt-14 max-phone:pt-[50px]',
    )}
    contentClassName={classNames(
      // A centred stack, the width the punchline sizes itself against
      '@container flex flex-col items-center gap-[30px] text-center max-sheet:gap-[22px]',
      // Centred, it may reach 16px into the sheet's margins, so the role words' one line has room to spare
      'sheet:-mx-4 sheet:w-[calc(100%+2rem)]',
    )}
  >
    <h1
      {...FIREWORKS_AVOID_PROPS}
      className="m-0 font-mono text-xs leading-none font-medium tracking-[0.24em] text-ink-muted uppercase"
    >
      {name}
    </h1>
    <p
      {...FIREWORKS_AVOID_PROPS}
      className={classNames(
        'm-0 font-serif tracking-[-0.01em] text-balance text-ink',
        // Sized by the width it has: one line on desktop, two on a phone (spec PUN-2).
        // One optical size at every size, so its width keeps in step with its size
        "text-[clamp(19px,3.8cqi,56px)] leading-[1.2] [font-variation-settings:'opsz'_30]",
        'max-sheet:text-[clamp(18px,7.25cqi,36px)] max-sheet:leading-[1.25]',
      )}
    >
      {punchline}
    </p>
    <RoleWords words={roleWords} />
  </SectionShell>
);
