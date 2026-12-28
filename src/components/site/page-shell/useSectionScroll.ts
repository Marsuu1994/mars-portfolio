import {type RefObject, useEffect, useState} from 'react';
import type {Section} from '@/content/sections';
import {
  currentSectionIndex,
  dotPositions,
  maxScrollOf,
  scrollProgress,
} from './scrollPosition';

interface SectionScroll {
  /** The index of the section the reader is on */
  currentIndex: number;
  /** Where each section's dot sits on the rail, from 0 to 1 */
  positions: number[];
}

const sameNumbers = (left: number[], right: number[]) =>
  left.length === right.length &&
  left.every((value, index) => value === right[index]);

/**
 * The page's one scroll listener. It tracks the current section and where the
 * dots sit, and draws the rail's fill straight onto `fillRef`, since the fill
 * changes every frame. The sections' positions are measured again whenever
 * the window resizes, the fonts load, or any section changes size.
 */
export const useSectionScroll = (
  sections: readonly Section[],
  fillRef: RefObject<HTMLElement | null>,
): SectionScroll => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [positions, setPositions] = useState<number[]>(() =>
    sections.map((_, index) => index / Math.max(1, sections.length - 1)),
  );

  useEffect(() => {
    const elements = sections
      .map(({id}) => document.getElementById(id))
      .filter(element => element !== null);
    let sectionTops: number[] = [];
    let maxScroll = 1;
    const frames = new Set<number>();

    const update = () => {
      const {scrollY, innerHeight} = window;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${scrollProgress(scrollY, maxScroll)})`;
      }
      setCurrentIndex(
        currentSectionIndex({
          sectionTops,
          scrollY,
          viewportHeight: innerHeight,
          maxScroll,
        }),
      );
    };

    const measure = () => {
      sectionTops = elements.map(element => element.offsetTop);
      maxScroll = maxScrollOf(
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      const next = dotPositions(sectionTops, maxScroll);
      setPositions(previous => (sameNumbers(previous, next) ? previous : next));
      update();
    };

    /** Run `work` once on the next frame, however often it is asked for. */
    const onNextFrame = (work: () => void) => {
      let frame = 0;
      return () => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          frames.delete(frame);
          frame = 0;
          work();
        });
        frames.add(frame);
      };
    };
    const onScroll = onNextFrame(update);
    const onLayout = onNextFrame(measure);

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onLayout);
    window.addEventListener('load', onLayout);
    void document.fonts.ready.then(onLayout);
    const resizeObserver = new ResizeObserver(onLayout);
    elements.forEach(element => resizeObserver.observe(element));
    measure();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayout);
      window.removeEventListener('load', onLayout);
      resizeObserver.disconnect();
      frames.forEach(frame => window.cancelAnimationFrame(frame));
    };
  }, [sections, fillRef]);

  return {currentIndex, positions};
};
