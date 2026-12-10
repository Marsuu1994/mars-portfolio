'use client';

import {type CSSProperties, type KeyboardEvent, useRef, useState} from 'react';
import {classNames} from '../classNames';
import {REDUCED_MOTION_QUERY} from '../motion';
import type {BoxCase} from './boxCase';
import {BoxFrame} from './BoxFrame';
import {ArrowDirection, CarouselArrow} from './CarouselArrow';
import {CaseText} from './CaseText';
import {caseAfterStep, caseAtScroll, positionLabel} from './carouselPosition';
import {PEEK_STYLE, carouselLabel, caseLabel} from './constants';

interface BoxCarouselProps {
  name: string;
  /** More than one case, in the order the carousel shows them */
  cases: readonly BoxCase[];
  className?: string;
  style?: CSSProperties;
}

/**
 * A display box with more than one case, as a carousel. The seal strip ends
 * with the box's position, the picture is the drawing area,
 * which shows the current case's drawing with a peek of its neighbour, and
 * the text is the current case's.
 *
 * The drawing area is a strip of drawings that scrolls sideways and stops on
 * one of them, so a swipe moves it as the arrows do; the current case is
 * read back from where it has scrolled to.
 */
export const BoxCarousel = ({
  name,
  cases,
  className,
  style,
}: BoxCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  /** The case an arrow or a key is scrolling to, until the strip gets there */
  const scrollTargetRef = useRef<number | null>(null);

  const caseCount = cases.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === caseCount - 1;

  const drawingOf = (strip: HTMLElement, index: number) =>
    strip.children[index] as HTMLElement | undefined;

  /** Moves one case forward or back; at either end it stays where it is. */
  const stepBy = (step: number) => {
    const strip = stripRef.current;
    const nextIndex = caseAfterStep(currentIndex, step, caseCount);
    const drawing = strip && drawingOf(strip, nextIndex);
    if (!strip || !drawing || nextIndex === currentIndex) return;
    scrollTargetRef.current = nextIndex;
    strip.scrollTo({
      left: drawing.offsetLeft,
      behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches
        ? 'instant'
        : 'smooth',
    });
    setCurrentIndex(nextIndex);
  };

  /** Reads the current case back from where the strip has scrolled to. */
  const followScroll = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const shownIndex = caseAtScroll({
      scrollLeft: strip.scrollLeft,
      caseStep:
        (drawingOf(strip, 1)?.offsetLeft ?? 0) -
        (drawingOf(strip, 0)?.offsetLeft ?? 0),
      maxScroll: strip.scrollWidth - strip.clientWidth,
      caseCount,
    });
    // On the way to the case an arrow asked for, the strip passes over the
    // one it left: the box already shows the one it is going to.
    if (scrollTargetRef.current !== null) {
      if (shownIndex !== scrollTargetRef.current) return;
      scrollTargetRef.current = null;
    }
    setCurrentIndex(shownIndex);
  };

  /** A finger or a wheel takes the strip over: follow it from here on. */
  const releaseScrollTarget = () => {
    scrollTargetRef.current = null;
  };

  const handleScrollEnd = () => {
    releaseScrollTarget();
    followScroll();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    stepBy(event.key === 'ArrowRight' ? 1 : -1);
  };

  const renderDrawingArea = () => (
    <div
      style={PEEK_STYLE}
      onKeyDown={handleKeyDown}
      className="relative min-w-0 overflow-hidden"
    >
      <div
        ref={stripRef}
        onScroll={followScroll}
        onScrollEnd={handleScrollEnd}
        onPointerDown={releaseScrollTarget}
        onWheel={releaseScrollTarget}
        className={classNames(
          // A strip of drawings that scrolls sideways, with no scrollbar
          'relative flex overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          // It always stops on one drawing
          'snap-x snap-mandatory',
        )}
      >
        {cases.map(({key, drawing}, index) => (
          <div
            key={key}
            role="group"
            aria-label={caseLabel(name, index + 1, caseCount)}
            tabIndex={index === currentIndex ? 0 : -1}
            className={classNames(
              // Each drawing takes all but the peek, so its neighbour shows at the edge
              'min-w-0 shrink-0 grow-0 basis-[calc(100%-var(--peek))]',
              // The strip stops on every drawing, one at a time
              'snap-start snap-always',
              'border-r border-hairline last:border-r-0',
              'focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-accent',
            )}
          >
            {drawing}
          </div>
        ))}
      </div>
      <CarouselArrow
        direction={ArrowDirection.Previous}
        usable={!isFirst}
        onPress={() => stepBy(-1)}
      />
      <CarouselArrow
        direction={ArrowDirection.Next}
        usable={!isLast}
        onPress={() => stepBy(1)}
      />
    </div>
  );

  return (
    <BoxFrame
      name={name}
      label={carouselLabel(name)}
      className={className}
      style={style}
      roleDescription="carousel"
      sealEnd={
        <span className="ml-auto font-normal tracking-[0.06em] whitespace-nowrap text-ink-muted tabular-nums">
          {positionLabel(currentIndex, caseCount)}
        </span>
      }
      picture={renderDrawingArea()}
    >
      <div className="grid min-w-0">
        {cases.map(({key, title, description, href}, index) => (
          <CaseText
            key={key}
            title={title}
            description={description}
            href={href}
            isCurrent={index === currentIndex}
          />
        ))}
      </div>
    </BoxFrame>
  );
};
