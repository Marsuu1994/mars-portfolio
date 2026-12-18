import {classNames} from '@/components/ui/classNames';
import type {EarlierJob} from '@/content/workSection';
import {NAME_CLASS_NAME, SMALL_TYPE_CLASS_NAME} from './constants';

interface EarlierJobsProps {
  /** The small label above the jobs */
  label: string;
  jobs: readonly EarlierJob[];
}

/**
 * Mars's jobs before WePay, in words only, under a small label: one to a
 * row, and two to a row on a wide desktop. Each is its company's name and
 * years, its role and its description. On a phone, everything is centred
 * and the years take a line of their own.
 */
export const EarlierJobs = ({label, jobs}: EarlierJobsProps) => {
  const renderJob = ({name, years, role, description}: EarlierJob) => (
    <div key={name}>
      <div
        className={classNames(
          'flex flex-wrap items-baseline gap-3',
          // A phone: the years on a line of their own, centred
          'max-phone:flex-col max-phone:items-center max-phone:gap-0.5',
        )}
      >
        <span className={NAME_CLASS_NAME}>{name}</span>
        <span className={SMALL_TYPE_CLASS_NAME}>{years}</span>
      </div>
      <p className="mt-[3px] mb-0 text-[15px] text-ink-soft max-phone:text-[13.5px]">
        {role}
      </p>
      <p
        className={classNames(
          'mt-1.5 mb-0 text-[14px] leading-[1.55] text-ink',
          'max-phone:text-[13px]',
        )}
      >
        {description}
      </p>
    </div>
  );

  return (
    // A wider gap above than the level arrow between two stages: 48px, 40px on a phone
    <div className="mt-12 max-phone:mt-10 max-phone:text-center">
      <p
        className={classNames(
          SMALL_TYPE_CLASS_NAME,
          'mt-0 mb-3.5 max-phone:mb-3',
        )}
      >
        {label}
      </p>
      <div
        className={classNames(
          // One to a row, two to a row on a wide desktop
          'grid grid-cols-[minmax(0,1fr)] wide:grid-cols-2',
          'gap-6 max-phone:gap-[22px] wide:gap-7',
        )}
      >
        {jobs.map(renderJob)}
      </div>
    </div>
  );
};
