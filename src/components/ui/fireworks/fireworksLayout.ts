import {FIREWORKS_AVOID_SELECTOR} from './constants';
import {DESKTOP_QUERY} from '../screens';
import {type Area, avoidArea} from './fireworkGeometry';
import type {FireworksLayout} from './fireworksMessages';

/** What one measure of the page found, kept until something can have moved it */
interface Measured {
  pageHeight: number;
  /** The areas to keep clear of that scroll with the page, in page coordinates */
  scrolling: Area[];
  /** The elements to keep clear of that stay put as the page scrolls, as they sit in the window */
  fixed: Area[];
}

/** Whether `element` stays put in the window as the page scrolls: it or an element around it is fixed. */
const isFixed = (element: Element, known: Map<Element, boolean>): boolean => {
  const seen = known.get(element);
  if (seen !== undefined) return seen;
  const {parentElement} = element;
  const fixed =
    getComputedStyle(element).position === 'fixed' ||
    (parentElement !== null && isFixed(parentElement, known));
  known.set(element, fixed);
  return fixed;
};

/** An inline style without its transform, parsed on an element outside the page so nothing is laid out */
const styleWithoutTransform = (style: string | null) => {
  const {style: parsed} = document.createElement('div');
  parsed.cssText = style ?? '';
  parsed.removeProperty('transform');
  return parsed.cssText;
};

/**
 * Whether a change can move what fireworks keep clear of. A new transform on
 * an element that holds nothing they keep clear of moves nothing else, such
 * as the rail's fill, hidden on a phone, whose transform changes on every
 * scroll frame.
 */
const canMoveAvoided = ({
  type,
  attributeName,
  target,
  oldValue,
}: MutationRecord) => {
  if (type !== 'attributes' || attributeName !== 'style') return true;
  if (!(target instanceof Element)) return true;
  if (
    target.matches(FIREWORKS_AVOID_SELECTOR) ||
    target.querySelector(FIREWORKS_AVOID_SELECTOR) !== null
  ) {
    return true;
  }
  return (
    styleWithoutTransform(oldValue) !==
    styleWithoutTransform(target.getAttribute('style'))
  );
};

/**
 * Reads the page's layout for the fireworks (FireworksLayout), measuring it
 * only when something can have moved what they keep clear of. Measuring the
 * page forces the browser to work out its styles and layout, and with the
 * moving drawings' animations running that is costly on a phone; between
 * changes, a firework reads the last measure.
 *
 * The measure is forgotten when the window resizes, the page or an element
 * kept clear of changes size, anything in the page changes but a transform
 * that moves nothing kept clear of, an element
 * inside it scrolls, or a font loads; the next read measures again. The
 * page's own scroll moves nothing in page coordinates, so the layout is read
 * at the scroll the page last reported through `scrolled`; a fixed element,
 * such as the header, moves with the window, so its area is placed at that
 * scroll on every read.
 */
export const watchFireworksLayout = () => {
  let measured: Measured | undefined;
  let scrollY = window.scrollY;
  const forget = () => {
    measured = undefined;
  };
  const sizes = new ResizeObserver(forget);
  const changes = new MutationObserver(records => {
    if (records.some(canMoveAvoided)) forget();
  });
  /** Elements whose size is watched: observing one again would report its size again, and forget the measure each time */
  const watched = new Set<Element>();
  const watchSize = (element: Element) => {
    if (watched.has(element)) return;
    watched.add(element);
    sizes.observe(element);
  };
  const innerScroll = ({target}: Event) => {
    if (target !== document) forget();
  };

  const measure = (): Measured => {
    scrollY = window.scrollY;
    const pageHeight = document.documentElement.scrollHeight;
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      return {pageHeight, scrolling: [], fixed: []};
    }
    const known = new Map<Element, boolean>();
    const scrolling: Area[] = [];
    const fixed: Area[] = [];
    for (const element of document.querySelectorAll(FIREWORKS_AVOID_SELECTOR)) {
      watchSize(element);
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0) continue;
      if (isFixed(element, known)) fixed.push(rect);
      else scrolling.push(avoidArea(rect, scrollY));
    }
    return {pageHeight, scrolling, fixed};
  };

  watchSize(document.documentElement);
  watchSize(document.body);
  changes.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeOldValue: true,
    characterData: true,
  });
  document.addEventListener('scroll', innerScroll, {
    capture: true,
    passive: true,
  });
  document.fonts.addEventListener('loadingdone', forget);

  return {
    /** The page's layout now: measured again only if something can have moved it */
    read: (): FireworksLayout => {
      measured ??= measure();
      const {pageHeight, scrolling, fixed} = measured;
      return {
        scrollY,
        pageHeight,
        avoid: [...scrolling, ...fixed.map(rect => avoidArea(rect, scrollY))],
      };
    },
    /** The page scrolled to `nextScrollY` */
    scrolled: (nextScrollY: number) => {
      scrollY = nextScrollY;
    },
    /** Measure again on the next read, such as after the window resizes */
    forget,
    stop: () => {
      sizes.disconnect();
      changes.disconnect();
      document.removeEventListener('scroll', innerScroll, {capture: true});
      document.fonts.removeEventListener('loadingdone', forget);
    },
  };
};
