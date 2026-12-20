import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import {type DetailEntry, detailHref} from '@/content/details';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {MORE_FRAME} from './constants';

interface MoreDetailsProps {
  /** The heading over them, which also names the list */
  heading: string;
  /** The section's other cases, in the order it shows them */
  entries: readonly DetailEntry[];
}

/**
 * The end of a detail page: the section's other cases, each with its
 * drawing, its box's name, its title and its description, leading to its
 * page. On desktop, the cases sit in three columns as wide as the text, their
 * drawings in frames of one height. On a phone, each case takes a row, with a
 * small drawing beside its words.
 */
export const MoreDetails = ({heading, entries}: MoreDetailsProps) => (
  <nav
    aria-label={heading}
    {...FIREWORKS_AVOID_PROPS}
    className="border-t border-hairline pt-10"
  >
    <h2 className="m-0 mb-6 font-sans text-[18px] font-semibold text-ink">
      {heading}
    </h2>
    <ul
      className={classNames(
        // A bare list
        'm-0 list-none p-0',
        // Three columns on desktop, one under the other on a phone
        'grid grid-cols-3 gap-6 max-phone:grid-cols-1 max-phone:gap-5',
      )}
    >
      {entries.map(({boxName, displayCase}) => {
        const {slug, title, description, drawing, drawingLabel} = displayCase;
        return (
          <li key={slug}>
            <a
              href={detailHref(slug)}
              className={classNames(
                FOCUS_RING,
                // The whole entry leads to the case; its title underlines when pointed at
                'group grid grid-cols-1 content-start gap-2 no-underline',
                // On a phone, the drawing on the left and the words beside it
                'max-phone:grid-cols-[112px_1fr] max-phone:gap-x-4',
              )}
            >
              <div
                className={classNames(
                  // A frame with a hairline, the drawing centred in it
                  'flex items-center overflow-hidden rounded-md border border-hairline bg-card',
                  MORE_FRAME,
                  // On a phone, beside the three lines of words
                  'max-phone:row-span-3',
                )}
              >
                <div className="w-full">
                  <DrawingFigure drawing={drawing} label={drawingLabel} />
                </div>
              </div>
              <span
                className={classNames(
                  // Small spaced grey capitals, as on a box's seal strip
                  'font-mono text-[10.5px] tracking-[0.12em] text-ink-muted uppercase',
                  // A little room under the frame on desktop
                  'mt-1 max-phone:mt-0',
                )}
              >
                {boxName}
              </span>
              <span
                className={classNames(
                  'font-sans text-[16px] leading-[1.35] font-semibold text-ink',
                  // Underlined while the entry is pointed at (desktop only: `hover:`)
                  'group-hover:underline group-hover:underline-offset-3',
                )}
              >
                {title}
              </span>
              <span
                className={classNames(
                  'font-sans text-[14px] leading-[1.5] text-ink-muted',
                  // Cut at two lines with an ellipsis
                  'line-clamp-2',
                )}
              >
                {description}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  </nav>
);
