import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';
import {
  Tooltip,
  TooltipCase,
  TooltipSide,
} from '@/components/ui/tooltip/Tooltip';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import {RAIL_LABEL_OFFSET} from './constants';
import {railDotLabel, railName, sectionHref} from './sectionNames';

export enum DotLook {
  /** Before the current section */
  Passed = 'passed',
  Current = 'current',
  /** After the current section */
  Ahead = 'ahead',
}

const DOT_LOOK_CLASS: Record<DotLook, string> = {
  [DotLook.Passed]: 'size-[7px] border-accent bg-accent',
  [DotLook.Current]: 'size-[11px] border-accent bg-accent shadow-current-dot',
  [DotLook.Ahead]: 'size-[7px] border-ink-muted bg-sheet',
};

interface RailDotProps {
  section: Section;
  index: number;
  look: DotLook;
  /** Where the dot sits on the rail, from 0 (top) to 1 (bottom) */
  position: number;
}

/** A section's dot on the rail: a link to it, named on hover on desktop. */
export const RailDot = ({section, index, look, position}: RailDotProps) => (
  <Tooltip
    label={railName(index, section)}
    side={TooltipSide.Left}
    sideOffset={RAIL_LABEL_OFFSET}
    letterCase={TooltipCase.Capitals}
  >
    <a
      href={sectionHref(section)}
      aria-label={railDotLabel(section)}
      aria-current={look === DotLook.Current ? 'true' : undefined}
      style={{top: `${position * 100}%`}}
      className={classNames(
        FOCUS_RING,
        'absolute left-1/2 size-6 -translate-1/2',
      )}
    >
      <span
        className={classNames(
          DOT_LOOK_CLASS[look],
          // A circle in the middle of its 24px target
          'absolute top-1/2 left-1/2 -translate-1/2 rounded-full border',
          // Changes colour and size over 0.25 s
          'transition-all duration-250 ease-[ease]',
        )}
      />
    </a>
  </Tooltip>
);
