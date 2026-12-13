import {classNames} from '@/components/ui/classNames';
import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import type {ProductCaseEntry} from '@/content/productSection';
import {DrawingFigure} from '../drawings/DrawingFigure';
import {MORE_CASES_HEADING} from './constants';

interface MoreCasesProps {
  /** The other cases, in the order the product section shows them */
  entries: readonly ProductCaseEntry[];
}

/**
 * The end of an article: the other cases, each with its drawing, its card's
 * name, its title and its description, leading to its page. Three across on
 * desktop, one under the other on a phone.
 */
export const MoreCases = ({entries}: MoreCasesProps) => (
  <nav
    aria-label={MORE_CASES_HEADING}
    {...FIREWORKS_AVOID_PROPS}
    className="border-t border-hairline pt-10"
  >
    <h2 className="m-0 mb-6 font-sans text-[18px] font-semibold text-ink">
      {MORE_CASES_HEADING}
    </h2>
    <ul className="m-0 grid list-none grid-cols-3 gap-6 p-0 max-sheet:grid-cols-1">
      {entries.map(({card, productCase}) => {
        const {href, title, description, drawing, drawingLabel} = productCase;
        return (
          <li key={href}>
            <a
              href={href}
              className={classNames(
                FOCUS_RING,
                // The whole entry leads to the case; its title underlines when pointed at
                'group flex flex-col gap-2 no-underline',
              )}
            >
              <div className="overflow-hidden rounded-md border border-hairline bg-card p-2">
                <DrawingFigure drawing={drawing} label={drawingLabel} />
              </div>
              <span className="mt-1 font-mono text-[10.5px] tracking-[0.12em] text-ink-muted uppercase">
                {card.name}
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
