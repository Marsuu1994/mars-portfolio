import {type RefObject, useEffect, useState} from 'react';

/**
 * Whether at least `share` of an element is in the window while the window
 * has focus: what moves on the page plays only then, and pauses while the
 * reader has scrolled it away or is in another window or app. With a share of
 * 0, any part of it in the window counts.
 *
 * Until the browser first reports where the element is, it counts as out of
 * the window, or as in it when `startsInWindow` says so: what moves from the
 * moment the page opens, by CSS alone, keeps moving while the page loads. It
 * starts focused, without asking: in a frame, such as a preview's, the page
 * reads as unfocused until it is clicked.
 */
export const useInWindowAndFocused = (
  ref: RefObject<Element | null>,
  share: number,
  startsInWindow = false,
) => {
  const [inWindow, setInWindow] = useState(startsInWindow);
  const [focused, setFocused] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      // The latest entry, should several crossings come in one callback
      entries => {
        const {isIntersecting, intersectionRatio} = entries[entries.length - 1];
        setInWindow(isIntersecting && intersectionRatio >= share);
      },
      // The page's own window, even when the page sits in a frame
      {root: document, threshold: share},
    );
    observer.observe(ref.current!);
    const focus = () => setFocused(true);
    const blur = () => setFocused(false);
    window.addEventListener('focus', focus);
    window.addEventListener('blur', blur);
    return () => {
      observer.disconnect();
      window.removeEventListener('focus', focus);
      window.removeEventListener('blur', blur);
    };
  }, [ref, share]);

  return inWindow && focused;
};
