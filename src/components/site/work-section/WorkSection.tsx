import {Fragment} from 'react';
import {DrawingFigure} from '@/components/site/drawings/DrawingFigure';
import {BoxText} from '@/components/ui/display-box/BoxText';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import type {Section} from '@/content/sections';
import type {WorkCase, WorkCaseId} from '@/content/workSection';
import {SectionShell} from '../sections/SectionShell';
import {SectionHeading} from '../sections/SectionHeading';
import {boxWidthStyle, phoneBoxWidthPercent} from './constants';
import {LevelArrow} from './LevelArrow';
import {ZoomLines} from './ZoomLines';

interface WorkSectionProps {
  section: Section;
  tagline: string;
  cases: readonly WorkCase[];
}

/**
 * The Work section: its title, its tagline, and its three cases, each in a
 * display box a level bigger than the one above it, with a level arrow
 * between each two on desktop and the zoom lines on a phone. No case has a page of its own yet (#14), so each View
 * more shows the Coming soon banner. The folder's README maps its components.
 */
export const WorkSection = ({section, tagline, cases}: WorkSectionProps) => {
  /** What sits between two boxes: the level arrow on desktop, the zoom lines on a phone */
  const renderLevelMarks = (upperId: WorkCaseId, lowerId: WorkCaseId) => (
    <>
      <LevelArrow upperBoxWidthStyle={boxWidthStyle(upperId)} />
      <ZoomLines
        upperWidthPercent={phoneBoxWidthPercent(upperId)}
        lowerWidthPercent={phoneBoxWidthPercent(lowerId)}
      />
    </>
  );

  const renderCase = (
    {id, name, title, description, drawing, figureLabel}: WorkCase,
    index: number,
  ) => (
    <Fragment key={id}>
      {index > 0 && renderLevelMarks(cases[index - 1].id, id)}
      <DisplayBox
        name={name}
        label={name}
        style={boxWidthStyle(id)}
        className="w-(--box-width) max-phone:w-(--box-width-phone)"
        picture={<DrawingFigure drawing={drawing} label={figureLabel} />}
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
      {/* Every box on the left on desktop, centred on a phone */}
      <div className="flex flex-col items-start max-phone:items-center">
        {cases.map(renderCase)}
      </div>
    </SectionShell>
  );
};
