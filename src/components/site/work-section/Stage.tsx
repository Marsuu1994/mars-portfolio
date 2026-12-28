import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import {classNames} from '@/components/ui/classNames';
import type {WorkStage} from '@/content/workSection';
import {boxCasesOf} from '../sections/boxCases';
import {
  NAME_CLASS_NAME,
  SMALL_TYPE_CLASS_NAME,
  boxWidthStyle,
} from './constants';

interface StageProps {
  stage: WorkStage;
}

/**
 * One stage of Mars's work, a level wider than the one above it: its head
 * (the title, the company and the team, then the months), its bio, and its case's box, all as
 * wide as the stage. On a phone the head and the bio are centred, while the
 * box keeps its own text on the left, as every display box does.
 */
export const Stage = ({
  stage: {id, role, company, team, months, bio, name, cases},
}: StageProps) => (
  <div
    style={boxWidthStyle(id)}
    className={classNames(
      'flex w-(--box-width) min-w-0 flex-col',
      // A phone: its own width, centred text
      'max-phone:w-(--box-width-phone) max-phone:text-center',
    )}
  >
    <div
      className={classNames(
        'flex flex-col items-start gap-[3px]',
        // A phone: centred lines, a little closer
        'max-phone:items-center max-phone:gap-0.5',
      )}
    >
      <p className="m-0">
        <span className={NAME_CLASS_NAME}>{role}</span>{' '}
        {/* On a phone the company and the team take a line of their own, with no dot before them */}
        <span
          className={classNames(
            'text-[15px] text-ink-muted',
            'max-phone:block max-phone:text-[13.5px]',
          )}
        >
          <span className="max-phone:hidden">· </span>
          {company} · {team}
        </span>
      </p>
      <span className={SMALL_TYPE_CLASS_NAME}>{months}</span>
    </div>
    <p
      className={classNames(
        'mt-1.5 mb-3.5 text-[14px] leading-[1.55] text-ink-soft',
        // A phone: a little smaller, and closer to the box
        'max-phone:mb-3 max-phone:text-[13px]',
      )}
    >
      {bio}
    </p>
    <DisplayBox name={name} cases={boxCasesOf(cases)} className="text-left" />
  </div>
);
