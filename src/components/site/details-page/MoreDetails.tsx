import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import {type DetailEntry, detailHref} from '@/content/details';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {MORE_CAP} from './constants';

interface MoreDetailsProps {
  /** The heading over them, which also names the list */
  heading: string;
  /** The section's other cases, in the order it shows them */
  entries: readonly DetailEntry[];
}

/**
 * The end of a detail page: the section's other cases, each with its
 * drawing, its box's name, its title and its hook, leading to its page. On
 * desktop three columns as wide as the text, their drawings in frames of one
 * height; on a phone one row each, a small drawing beside the words.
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
    <ul className="m-0 grid list-none grid-cols-3 gap-6 p-0 max-phone:grid-cols-1 max-phone:gap-5">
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
                  // A frame of one height for every drawing, the drawing centred in it
                  'flex h-[136px] items-center overflow-hidden rounded-md border border-hairline bg-card p-2',
                  'max-phone:row-span-3 max-phone:h-[88px]',
                  MORE_CAP,
                )}
              >
                <div className="w-full">
                  <DrawingFigure drawing={drawing} label={drawingLabel} />
                </div>
              </div>
              <span className="mt-1 font-mono text-[10.5px] tracking-[0.12em] text-ink-muted uppercase max-phone:mt-0">
                {boxName}
              </span>
              <span className="font-sans text-[16px] leading-[1.35] font-semibold text-ink group-hover:underline group-hover:underline-offset-3">
                {title}
              </span>
              <span className="line-clamp-2 font-sans text-[14px] leading-[1.5] text-ink-muted">
                {description}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  </nav>
);
