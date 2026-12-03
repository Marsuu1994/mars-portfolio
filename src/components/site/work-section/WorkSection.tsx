import {Fragment} from 'react';
import {BoxText} from '@/components/ui/display-box/BoxText';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import type {Section} from '@/content/sections';
import type {WorkCase} from '@/content/workSection';
import {SectionShell} from '../sections/SectionShell';
import {SectionHeading} from '../sections/SectionHeading';
import {CaseFigure} from './CaseFigure';
import {boxWidthStyle} from './constants';
import {LevelArrow} from './LevelArrow';

interface WorkSectionProps {
  section: Section;
  tagline: string;
  cases: readonly WorkCase[];
}

/**
 * The Work section: its title, its tagline, and its three cases, each in a
 * display box a level bigger than the one above it, with a level arrow
 * between each two. No case has a page of its own yet (#14), so each View
 * more shows the Coming soon banner. The folder's README maps its components.
 */
export const WorkSection = ({section, tagline, cases}: WorkSectionProps) => {
  const renderCase = (
    {id, name, title, description, figureLabel}: WorkCase,
    index: number,
  ) => (
    <Fragment key={id}>
      {index > 0 && (
        <LevelArrow upperBoxWidthStyle={boxWidthStyle(cases[index - 1].id)} />
      )}
      <DisplayBox
        name={name}
        label={name}
        style={boxWidthStyle(id)}
        className="w-(--box-width) max-phone:w-(--box-width-phone)"
        picture={<CaseFigure caseId={id} label={figureLabel} />}
      >
        <BoxText title={title} description={description} />
      </DisplayBox>
    </Fragment>
  );

  return (
    <SectionShell
      section={section}
      // Room for the header above the title, and for the next section below
      className="section-room"
      contentClassName="flex flex-col gap-7"
    >
      <SectionHeading section={section} tagline={tagline} />
      {/* The boxes line up on the left on desktop, and are centred on a phone (spec SEC-3) */}
      <div className="flex flex-col items-start max-phone:items-center">
        {cases.map(renderCase)}
      </div>
    </SectionShell>
  );
};
