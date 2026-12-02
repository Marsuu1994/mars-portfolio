import {classNames} from '../classNames';
import {ViewMore} from './ViewMore';

interface BoxTextProps {
  title: string;
  /** Any length: it is cut at two lines */
  description: string;
  /** The thing's own page, if it has one yet */
  href?: string;
  /** Hidden behind another text in the same place, as a carousel's other cases are */
  hidden?: boolean;
  /** What the box's section adds, such as a fade between texts */
  className?: string;
}

/**
 * A display box's text: its title with View more at the end of the same
 * line, and its description below, cut at two lines.
 */
export const BoxText = ({
  title,
  description,
  href,
  hidden = false,
  className = '',
}: BoxTextProps) => (
  <div
    aria-hidden={hidden || undefined}
    className={classNames(
      className,
      'flex min-w-0 flex-col gap-1.5 px-3.5 pt-3 pb-3.5',
    )}
  >
    <div className="flex min-w-0 items-baseline justify-between gap-3">
      <h3 className="m-0 min-w-0 text-[16px] leading-[1.3] font-semibold tracking-[-0.005em] text-ink">
        {title}
      </h3>
      <ViewMore href={href} hidden={hidden} />
    </div>
    <p className="m-0 line-clamp-2 text-[13.5px] leading-normal text-ink-muted">
      {description}
    </p>
  </div>
);
