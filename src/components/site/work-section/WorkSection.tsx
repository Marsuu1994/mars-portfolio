import {Fragment} from 'react';
import type {Section} from '@/content/sections';
import {classNames} from '@/components/ui/classNames';
import type {EarlierJob, WorkEmployer, WorkStage} from '@/content/workSection';
import {SectionShell} from '../sections/SectionShell';
import {SectionTitle} from '../sections/SectionTitle';
import {boxWidthStyle} from './constants';
import {EarlierJobs} from './EarlierJobs';
import {EmployerLabel} from './EmployerLabel';
import {LevelArrow} from './LevelArrow';
import {Stage} from './Stage';

interface WorkSectionProps {
  section: Section;
  /** The companies the stages were at, and the years */
  employer: WorkEmployer;
  tagline: string;
  stages: readonly WorkStage[];
  earlierLabel: string;
  earlierJobs: readonly EarlierJob[];
}

/**
 * The Work section: its title; the employer label, with the tagline under
 * it; the three stages at WePay and JPMorgan Chase, each a level wider than
 * the one above and holding one case in a display box, with a level arrow
 * between each two; and the two earlier jobs. No case has a page of its own
 * yet (mars-portfolio-archive#14), so each View more shows the Coming soon banner. The folder's
 * README maps its components.
 */
export const WorkSection = ({
  section,
  employer,
  tagline,
  stages,
  earlierLabel,
  earlierJobs,
}: WorkSectionProps) => {
  const renderStage = (stage: WorkStage, index: number) => (
    <Fragment key={stage.id}>
      {index > 0 && (
        <LevelArrow upperBoxWidthStyle={boxWidthStyle(stages[index - 1].id)} />
      )}
      <Stage stage={stage} />
    </Fragment>
  );

  return (
    <SectionShell
      section={section}
      // Room for the header above the title, and for the next section below
      className="section-room"
      contentClassName="flex flex-col gap-7"
    >
      <header>
        <SectionTitle section={section} />
      </header>
      <div>
        <EmployerLabel employer={employer} />
        <p
          className={classNames(
            'mt-1.5 mb-[22px] text-[15px] leading-[1.45] text-ink-muted',
            // A phone: centred, a little smaller and closer to the first stage
            'max-phone:mb-[18px] max-phone:text-center max-phone:text-[14px]',
          )}
        >
          {tagline}
        </p>
        {/* Every stage on the left on desktop, centred on a phone */}
        <div className="flex flex-col items-start max-phone:items-center">
          {stages.map(renderStage)}
        </div>
        <EarlierJobs label={earlierLabel} jobs={earlierJobs} />
      </div>
    </SectionShell>
  );
};
