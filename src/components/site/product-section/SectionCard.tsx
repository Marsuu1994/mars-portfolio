'use client';

import {type KeyboardEvent, useRef, useState} from 'react';
import {classNames} from '@/components/ui/classNames';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import {REDUCED_MOTION_QUERY} from '@/components/ui/motion';
import type {SectionCard as SectionCardContent} from '@/content/productSection';
import {ArrowDirection, CarouselArrow} from './CarouselArrow';
import {CaseText} from './CaseText';
import {caseAfterStep, caseAtScroll, positionLabel} from './carouselPosition';
import {PEEK_STYLE, cardLabel, caseLabel} from './constants';
import {CaseDrawingFigure} from './sketches/CaseDrawingFigure';

interface SectionCardProps {
  card: SectionCardContent;
}

/**
 * A section card: a display box holding a carousel of its cases. The seal
 * strip ends with the card's position, the picture is the drawing area,
 * which shows the current case's drawing with a peek of its neighbour, and
 * the text is the current case's.
 *
 * The drawing area is a strip of drawings that scrolls sideways and stops on
 * one of them, so a swipe moves it as the arrows do; the current case is
 * read back from where it has scrolled to.
 */
export const SectionCard = ({card: {name, cases}}: SectionCardProps) => {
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
    // one it left: the card already shows the one it is going to.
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
        {cases.map(({drawing, drawingLabel}, index) => (
          <div
            key={drawingLabel}
            role="group"
            aria-label={caseLabel(name, index + 1, caseCount)}
            tabIndex={index === currentIndex ? 0 : -1}
            className={classNames(
              // Each drawing takes all but the peek, so its neighbour shows at the edge,
              // 480 wide to 340 tall like the drawings' pages
              'aspect-[24/17] min-w-0 shrink-0 grow-0 basis-[calc(100%-var(--peek))]',
              // The strip stops on every drawing, one at a time
              'snap-start snap-always',
              'border-r border-hairline last:border-r-0',
              'focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-accent',
            )}
          >
            <CaseDrawingFigure drawing={drawing} label={drawingLabel} />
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
    <DisplayBox
      name={name}
      label={cardLabel(name)}
      roleDescription="carousel"
      sealEnd={
        <span className="ml-auto font-normal tracking-[0.06em] whitespace-nowrap text-ink-muted tabular-nums">
          {positionLabel(currentIndex, caseCount)}
        </span>
      }
      picture={renderDrawingArea()}
    >
      <div className="grid min-w-0">
        {cases.map((productCase, index) => (
          <CaseText
            key={productCase.drawingLabel}
            productCase={productCase}
            isCurrent={index === currentIndex}
          />
        ))}
      </div>
    </DisplayBox>
  );
};
