import type {RefObject} from 'react';
import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';
import {RAIL_LABEL} from './constants';
import {DotLook, RailDot} from './RailDot';

interface ProgressRailProps {
  sections: readonly Section[];
  currentIndex: number;
  positions: number[];
  /** The red fill, which the scroll listener draws every frame */
  fillRef: RefObject<HTMLDivElement | null>;
}

const lookOf = (index: number, currentIndex: number) => {
  if (index < currentIndex) return DotLook.Passed;
  if (index === currentIndex) return DotLook.Current;
  return DotLook.Ahead;
};

/** The line down the right side: a red fill for how far you've read, and a dot per section. */
export const ProgressRail = ({
  sections,
  currentIndex,
  positions,
  fillRef,
}: ProgressRailProps) => (
  <nav
    aria-label={RAIL_LABEL}
    className={classNames(
      // Fixed on the right, in the middle of the window, under the header.
      // Measured in svh, not top-1/2: a phone browser's toolbars change the
      // window's height as they collapse, and a percentage would make the
      // rail jump with them.
      'fixed top-[50svh] z-15 w-6 -translate-y-1/2',
      // Its distance from the edge and its length: shorter and closer on a phone
      'right-[calc(22px+env(safe-area-inset-right,0px))] h-[min(44vh,360px)]',
      'max-phone:right-[calc(8px+env(safe-area-inset-right,0px))] max-phone:h-[min(36vh,280px)]',
    )}
  >
    <div className="absolute top-0 left-1/2 -ml-[0.5px] h-full w-px bg-hairline" />
    <div
      ref={fillRef}
      className="absolute top-0 left-1/2 -ml-[0.5px] h-full w-px origin-top bg-accent [transform:scaleY(0)]"
    />
    {sections.map((section, index) => (
      <RailDot
        key={section.id}
        section={section}
        index={index}
        look={lookOf(index, currentIndex)}
        position={positions[index]}
      />
    ))}
  </nav>
);
