import type {Metadata} from 'next';
import {FIREWORKS_SHEET_PROPS} from '@/components/ui/fireworks/constants';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {PageChrome} from '@/components/site/page-shell/PageChrome';
import {SectionPlaceholder} from '@/components/site/sections/SectionPlaceholder';
import {SECTIONS} from '@/content/sections';
import {PAGE_HEADING} from './constants';

/** The page lives at /v1 until every section is built (#7). */
export const metadata: Metadata = {robots: {index: false, follow: false}};

export default function V1Page() {
  return (
    <>
      <Fireworks />
      <PageChrome sections={SECTIONS}>
        <main
          {...FIREWORKS_SHEET_PROPS}
          className="sheet-column paper-grain relative z-1 mx-auto bg-sheet max-sheet:bg-transparent max-sheet:bg-none sheet:shadow-[0_0_0_1px_var(--hairline),0_24px_70px_var(--sheet-shadow)]"
        >
          <h1 className="sr-only">{PAGE_HEADING}</h1>
          {SECTIONS.map(section => (
            <SectionPlaceholder key={section.id} section={section} />
          ))}
        </main>
      </PageChrome>
    </>
  );
}
