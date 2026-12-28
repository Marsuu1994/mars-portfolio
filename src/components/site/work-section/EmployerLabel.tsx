import {classNames} from '@/components/ui/classNames';
import type {WorkEmployer} from '@/content/workSection';
import {ChaseMark} from './ChaseMark';
import {SMALL_TYPE_CLASS_NAME} from './constants';
import {WePayLogo} from './WePayLogo';

interface EmployerLabelProps {
  employer: WorkEmployer;
}

/**
 * The line naming the two companies the stages were at: the WePay logo, a
 * dot, the Chase mark and the name, then the years. One line on the left on
 * desktop; two centred lines on a phone, the years on the second.
 */
export const EmployerLabel = ({
  employer: {name, years},
}: EmployerLabelProps) => (
  <div
    className={classNames(
      'flex flex-wrap items-center gap-3.5',
      // A phone: two centred lines
      'max-phone:flex-col max-phone:gap-1',
    )}
  >
    <div className="flex items-center gap-[9px] max-phone:gap-2">
      <WePayLogo />
      {/* In place of "and": a round dot, bigger than a dot in small type */}
      <span
        className={classNames(
          'shrink-0 rounded-full bg-ink-muted',
          // 6px across, 5px on a phone, with a little room either side
          'mx-1 size-1.5 max-phone:mx-0.5 max-phone:size-[5px]',
        )}
      />
      <ChaseMark />
      <span
        className={classNames(
          'font-semibold tracking-[-0.005em] text-ink',
          // 20px, 18px on a phone
          'text-[20px] max-phone:text-[18px]',
        )}
      >
        {name}
      </span>
    </div>
    <span className={SMALL_TYPE_CLASS_NAME}>{years}</span>
  </div>
);
