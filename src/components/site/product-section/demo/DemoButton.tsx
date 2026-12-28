import {classNames} from '@/components/ui/classNames';

/** The two buttons that can show in the middle of the demo video */
export enum DemoButtonKind {
  /** Under reduced motion, before the video has played (spec DEMO-7) */
  Play = 'play',
  /** Once the video has ended (spec DEMO-6) */
  Replay = 'replay',
}

/** What each button reads (spec Context) */
const LABEL: Record<DemoButtonKind, string> = {
  [DemoButtonKind.Play]: 'Play',
  [DemoButtonKind.Replay]: 'Replay',
};

/** Each button's icon, on a 24 × 24 grid: a filled triangle, and an arrow coming round */
const ICON_PATHS: Record<DemoButtonKind, string[]> = {
  [DemoButtonKind.Play]: ['M7 4.5v15l12-7.5z'],
  [DemoButtonKind.Replay]: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
};

/** The play triangle is filled; the replay arrow is drawn as a line. */
const ICON_LOOK: Record<DemoButtonKind, string> = {
  [DemoButtonKind.Play]: 'fill-current stroke-none',
  [DemoButtonKind.Replay]: 'fill-none stroke-current stroke-2',
};

interface DemoButtonProps {
  kind: DemoButtonKind;
  onPress: () => void;
}

/**
 * The Play or the Replay button: a dark, blurred pill with an icon and a
 * word, in the middle of the demo video. It lies over the video, so nothing
 * around it moves when it shows.
 */
export const DemoButton = ({kind, onPress}: DemoButtonProps) => (
  <button
    type="button"
    onClick={onPress}
    className={classNames(
      // In the middle of the video, over it
      'absolute top-1/2 left-1/2 -translate-1/2',
      // A pill: the icon, then the word
      'inline-flex cursor-pointer items-center gap-2 rounded-full border-0 py-2.5 pr-4 pl-[13px]',
      // A dark veil over the video, blurred, the same in both themes; darker while pointed at
      'bg-video-veil backdrop-blur-[8px] hover:bg-video-veil-strong',
      // Its word, white
      'font-sans text-[13px] leading-none font-medium text-on-video',
      // Fades in over 0.2 s when it shows (spec MO-5)
      'animate-fade-in',
      // A red ring under keyboard focus
      'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
    )}
  >
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={classNames(
        // An 18px icon, its lines with round ends and corners
        'size-[18px] [stroke-linecap:round] [stroke-linejoin:round]',
        // Filled or drawn as a line, by the icon
        ICON_LOOK[kind],
      )}
    >
      {ICON_PATHS[kind].map(path => (
        <path key={path} d={path} />
      ))}
    </svg>
    {LABEL[kind]}
  </button>
);
