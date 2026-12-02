import {useEffect, useRef, useState} from 'react';
import {classNames} from '@/components/ui/classNames';
import {REDUCED_MOTION_QUERY} from '@/components/ui/motion';
import type {DemoVideoFiles} from '@/content/productSection';
import {DemoButton, DemoButtonKind} from './DemoButton';
import {IN_VIEW_SHARE} from './constants';

/** Where the demo video is in its one play-through */
enum Phase {
  /** It hasn't started: the poster under it shows (spec DEMO-3) */
  Waiting = 'waiting',
  /** It has started: it plays while half of it is in the window (spec DEMO-5) */
  Started = 'started',
  /** It has played to its end, and stays on its last picture (spec DEMO-6) */
  Ended = 'ended',
  /** It can't be loaded: the poster under it stays (spec DEMO-8) */
  Failed = 'failed',
}

/** Until it starts, or when it can't be loaded, the video is see-through and the poster under it shows. */
const VIDEO_LOOK: Record<Phase, string> = {
  [Phase.Waiting]: 'opacity-0',
  [Phase.Started]: 'opacity-100',
  [Phase.Ended]: 'opacity-100',
  [Phase.Failed]: 'opacity-0',
};

/** The browser refused to start a video that wasn't started by a press. */
const isRefusedWithoutPress = (error: unknown) =>
  error instanceof DOMException && error.name === 'NotAllowedError';

interface DemoPlayerProps {
  files: DemoVideoFiles;
}

/**
 * One version of the demo video, over its poster: it starts the first time
 * half of it is in the window, pauses when less is, plays once, and shows
 * the Replay button at its end. Under reduced motion it waits for the Play
 * button. Rendered only in the browser, once the version is known.
 */
export const DemoPlayer = ({files: {video, label}}: DemoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState(Phase.Waiting);
  const [halfInWindow, setHalfInWindow] = useState(false);
  // Under reduced motion it doesn't start by itself (spec DEMO-7)
  const [waitsForPress, setWaitsForPress] = useState(
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      // The latest entry, should several crossings come in one callback
      entries =>
        setHalfInWindow(
          entries[entries.length - 1].intersectionRatio >= IN_VIEW_SHARE,
        ),
      // The page's own window, even when the page sits in a frame
      {root: document, threshold: IN_VIEW_SHARE},
    );
    observer.observe(videoRef.current!);
    return () => observer.disconnect();
  }, []);

  const shouldPlay =
    halfInWindow &&
    !waitsForPress &&
    (phase === Phase.Waiting || phase === Phase.Started);

  useEffect(() => {
    const element = videoRef.current!;
    if (!shouldPlay) {
      element.pause();
      return;
    }
    element.play().catch((error: unknown) => {
      // A phone saving its battery won't start a video by itself: it waits for Play
      if (isRefusedWithoutPress(error)) setWaitsForPress(true);
    });
  }, [shouldPlay]);

  const replay = () => {
    videoRef.current!.currentTime = 0;
    setPhase(Phase.Started);
  };

  const ON_PRESS: Record<DemoButtonKind, () => void> = {
    [DemoButtonKind.Play]: () => setWaitsForPress(false),
    [DemoButtonKind.Replay]: replay,
  };

  /** The button in the video's middle, if one shows */
  const buttonKind = (): DemoButtonKind | null => {
    switch (phase) {
      case Phase.Waiting:
      case Phase.Started:
        return waitsForPress ? DemoButtonKind.Play : null;
      case Phase.Ended:
        return DemoButtonKind.Replay;
      case Phase.Failed:
        return null;
      default: {
        const unhandled: never = phase;
        throw new Error(`Unknown phase: ${String(unhandled)}`);
      }
    }
  };

  const renderButton = () => {
    const kind = buttonKind();
    return kind && <DemoButton kind={kind} onPress={ON_PRESS[kind]} />;
  };

  return (
    <>
      <video
        ref={videoRef}
        src={video}
        aria-label={label}
        // No sound, no controls, inside the page: never full screen (spec DEMO-2)
        muted
        playsInline
        disablePictureInPicture
        preload="auto"
        onPlaying={() => setPhase(Phase.Started)}
        onEnded={() => setPhase(Phase.Ended)}
        onError={() => setPhase(Phase.Failed)}
        className={classNames(
          // It fills the frame, over the poster
          'absolute inset-0 size-full object-cover',
          VIDEO_LOOK[phase],
        )}
      />
      {renderButton()}
    </>
  );
};
