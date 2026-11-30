import {Composition} from 'remotion';
import {COMPOSITION_SIZE} from './constants';
import {Demo, Layout} from './Demo';
import {FPS, TOTAL_FRAMES} from './timeline';

/**
 * The three versions, rendered to three MP4s: wide (laptop and phone) for the
 * site's desktop width, mobile-only for its phone width, and desktop-only.
 * All three share one timeline, so they cut the same.
 */
export const RemotionRoot = () => (
  <>
    <Composition
      id="Wide"
      component={Demo}
      defaultProps={{layout: Layout.Wide}}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...COMPOSITION_SIZE.wide}
    />
    <Composition
      id="DesktopOnly"
      component={Demo}
      defaultProps={{layout: Layout.DesktopOnly}}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...COMPOSITION_SIZE.desktopOnly}
    />
    <Composition
      id="MobileOnly"
      component={Demo}
      defaultProps={{layout: Layout.MobileOnly}}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...COMPOSITION_SIZE.mobileOnly}
    />
  </>
);
