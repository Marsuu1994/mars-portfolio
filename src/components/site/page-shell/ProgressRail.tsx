import type {RefObject} from 'react';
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
    className="fixed top-1/2 right-[calc(22px+env(safe-area-inset-right,0px))] z-15 h-[min(44vh,360px)] w-6 -translate-y-1/2 max-phone:right-[calc(8px+env(safe-area-inset-right,0px))] max-phone:h-[min(36vh,280px)]"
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
