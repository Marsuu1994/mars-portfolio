/**
 * The demo's one clock. The laptop and the phone read their screens, gestures
 * and chat from here, so every beat starts and lands on the same frame on both
 * devices, even where their motions differ. The beats are the owner's
 * storyboard; their lengths are stand-ins until the recording sets them.
 */

export const FPS = 30;

/** The storyboard's five beats, in order. */
export enum Beat {
  OpenApp = 'openApp',
  SwitchToClaude = 'switchToClaude',
  PlanWithClaude = 'planWithClaude',
  BackToWorkbench = 'backToWorkbench',
  DailyUse = 'dailyUse',
}

export const BEATS: readonly Beat[] = [
  Beat.OpenApp,
  Beat.SwitchToClaude,
  Beat.PlanWithClaude,
  Beat.BackToWorkbench,
  Beat.DailyUse,
];

/** Stand-in lengths, in seconds; the recording sets the real ones. */
const BEAT_SECONDS: Record<Beat, number> = {
  [Beat.OpenApp]: 3,
  [Beat.SwitchToClaude]: 3,
  [Beat.PlanWithClaude]: 22,
  [Beat.BackToWorkbench]: 3,
  [Beat.DailyUse]: 15,
};

/** How long after a switching beat starts both devices land on the new screen. */
const LAND_SECONDS = 1.3;
/** How long a laptop click or phone tap comes before that landing. */
const PRESS_BEFORE_LAND_SECONDS = 0.4;
/** On the phone, the swipe home starts this long into a switching beat. */
const SWIPE_HOME_SECONDS = 0.3;
const SWIPE_SECONDS = 0.4;
/** In daily use, the two cards the owner ticks off, in seconds into the beat. */
const TICK_SECONDS = [2.8, 7.8];

export const toFrames = (seconds: number): number => Math.round(seconds * FPS);

export const beatStart = (beat: Beat): number =>
  toFrames(
    BEATS.slice(0, BEATS.indexOf(beat)).reduce(
      (total, earlier) => total + BEAT_SECONDS[earlier],
      0,
    ),
  );

/** The frame `seconds` into `beat`. */
export const frameInBeat = (beat: Beat, seconds: number): number =>
  beatStart(beat) + toFrames(seconds);

export const TOTAL_FRAMES = toFrames(
  BEATS.reduce((total, beat) => total + BEAT_SECONDS[beat], 0),
);

export const beatAt = (frame: number): Beat =>
  BEATS.filter(beat => beatStart(beat) <= frame).at(-1) ?? Beat.OpenApp;

export enum Device {
  Laptop = 'laptop',
  Phone = 'phone',
}

/** What fills a device's screen. Home is the laptop's desktop or the phone's home screen. */
export enum Screen {
  Home = 'home',
  EmptyBoard = 'emptyBoard',
  Claude = 'claude',
  Board = 'board',
}

interface ScreenChange {
  frame: number;
  screen: Screen;
}

const landing = (beat: Beat): number => frameInBeat(beat, LAND_SECONDS);
const swipeHome = (beat: Beat): number =>
  frameInBeat(beat, SWIPE_HOME_SECONDS + SWIPE_SECONDS);

const SCREEN_CHANGES: Record<Device, ScreenChange[]> = {
  [Device.Laptop]: [
    {frame: 0, screen: Screen.Home},
    {frame: landing(Beat.OpenApp), screen: Screen.EmptyBoard},
    {frame: landing(Beat.SwitchToClaude), screen: Screen.Claude},
    {frame: landing(Beat.BackToWorkbench), screen: Screen.Board},
  ],
  [Device.Phone]: [
    {frame: 0, screen: Screen.Home},
    {frame: landing(Beat.OpenApp), screen: Screen.EmptyBoard},
    {frame: swipeHome(Beat.SwitchToClaude), screen: Screen.Home},
    {frame: landing(Beat.SwitchToClaude), screen: Screen.Claude},
    {frame: swipeHome(Beat.BackToWorkbench), screen: Screen.Home},
    {frame: landing(Beat.BackToWorkbench), screen: Screen.Board},
  ],
};

/** The screen a device shows at `frame`, and the frame it came on. */
export const screenAt = (device: Device, frame: number): ScreenChange =>
  SCREEN_CHANGES[device].filter(change => change.frame <= frame).at(-1) ??
  SCREEN_CHANGES[device][0];

export enum Gesture {
  Click = 'click',
  Tap = 'tap',
  SwipeHome = 'swipeHome',
}

/** What a click or tap lands on; each device places these on its own screen. */
export enum Target {
  Browser = 'browser',
  Claude = 'claude',
  FirstCard = 'firstCard',
  HomeBar = 'homeBar',
}

export interface GestureEvent {
  frame: number;
  gesture: Gesture;
  target: Target;
}

const press = (beat: Beat): number =>
  frameInBeat(beat, LAND_SECONDS - PRESS_BEFORE_LAND_SECONDS);

/** The frames the owner ticks a card off in daily use, on both devices. */
export const TICK_FRAMES = TICK_SECONDS.map(seconds =>
  frameInBeat(Beat.DailyUse, seconds),
);

const ticks = (gesture: Gesture): GestureEvent[] =>
  TICK_FRAMES.map(frame => ({frame, gesture, target: Target.FirstCard}));

/** On the phone, the browser target is the Mars Workbench PWA's icon. */
export const GESTURES: Record<Device, GestureEvent[]> = {
  [Device.Laptop]: [
    {
      frame: press(Beat.OpenApp),
      gesture: Gesture.Click,
      target: Target.Browser,
    },
    {
      frame: press(Beat.SwitchToClaude),
      gesture: Gesture.Click,
      target: Target.Claude,
    },
    {
      frame: press(Beat.BackToWorkbench),
      gesture: Gesture.Click,
      target: Target.Browser,
    },
    ...ticks(Gesture.Click),
  ],
  [Device.Phone]: [
    {frame: press(Beat.OpenApp), gesture: Gesture.Tap, target: Target.Browser},
    {
      frame: frameInBeat(Beat.SwitchToClaude, SWIPE_HOME_SECONDS),
      gesture: Gesture.SwipeHome,
      target: Target.HomeBar,
    },
    {
      frame: press(Beat.SwitchToClaude),
      gesture: Gesture.Tap,
      target: Target.Claude,
    },
    {
      frame: frameInBeat(Beat.BackToWorkbench, SWIPE_HOME_SECONDS),
      gesture: Gesture.SwipeHome,
      target: Target.HomeBar,
    },
    {
      frame: press(Beat.BackToWorkbench),
      gesture: Gesture.Tap,
      target: Target.Browser,
    },
    ...ticks(Gesture.Tap),
  ],
};

export const SWIPE_FRAMES = toFrames(SWIPE_SECONDS);
