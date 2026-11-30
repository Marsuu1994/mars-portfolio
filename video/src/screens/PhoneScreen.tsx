import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {Board} from '../board/Board';
import {ClaudeChat} from '../chat/ClaudeChat';
import {
  APP_COLORS,
  CLAUDE_COLORS,
  DESKTOP_COLORS,
  FONT_SANS,
  PHONE_SCREEN,
} from '../constants';
import {progress} from '../motion';
import {Device, GESTURES, Screen, Target, screenAt} from '../timeline';
import {Pointer, type Point} from './Pointer';

/** Where the finger taps, in screen pixels: the second row of the home screen, and the first card. */
const TARGETS: Record<Target, Point> = {
  [Target.Browser]: {x: 57, y: 179},
  [Target.Claude]: {x: 146, y: 179},
  [Target.FirstCard]: {x: 200, y: 196},
  [Target.HomeBar]: {x: 195, y: 830},
};
const HOME_ICONS = 12;
/** The home screen's slots for the Mars Workbench PWA and the Claude app. */
const WORKBENCH_SLOT = 4;
const CLAUDE_SLOT = 5;
/** An app grows out of its icon as it opens. */
const ORIGIN: Record<Screen, string> = {
  [Screen.Home]: '50% 50%',
  [Screen.EmptyBoard]: '16% 24%',
  [Screen.Board]: '16% 24%',
  [Screen.Claude]: '40% 24%',
};

/** The phone's screen, at 390×844: the home screen, the Mars Workbench PWA and the Claude app. */
export const PhoneScreen = () => {
  const frame = useCurrentFrame();
  const current = screenAt(Device.Phone, frame);
  const opened = progress(frame, current.frame, 10);

  const renderStatusBar = () => (
    <div style={styles.statusBar}>
      <span>[time]</span>
      <span>●●●</span>
    </div>
  );

  const renderApp = (children: ReactNode) => (
    <div
      style={{
        ...styles.app,
        opacity: opened,
        transform: `scale(${0.88 + 0.12 * opened})`,
        transformOrigin: ORIGIN[current.screen],
      }}
    >
      {children}
    </div>
  );

  const renderWorkbench = (hasPlan: boolean) =>
    renderApp(
      <>
        {renderStatusBar()}
        <div style={styles.title}>Board</div>
        <Board device={Device.Phone} hasPlan={hasPlan} />
        <div style={styles.tabBar}>
          {[0, 1, 2, 3].map(index => (
            <i
              key={index}
              style={{
                ...styles.tab,
                background: index === 0 ? APP_COLORS.primary : APP_COLORS.line,
              }}
            />
          ))}
        </div>
      </>,
    );

  const renderCurrent = () => {
    switch (current.screen) {
      case Screen.Home:
        return null;
      case Screen.EmptyBoard:
        return renderWorkbench(false);
      case Screen.Board:
        return renderWorkbench(true);
      case Screen.Claude:
        return renderApp(<ClaudeChat device={Device.Phone} />);
      default: {
        const unhandled: never = current.screen;
        throw new Error(`Unknown screen: ${String(unhandled)}`);
      }
    }
  };

  const renderIcon = (slot: number) => {
    switch (slot) {
      case WORKBENCH_SLOT:
        return (
          <span
            key={slot}
            style={{...styles.icon, background: APP_COLORS.primary}}
          >
            W
          </span>
        );
      case CLAUDE_SLOT:
        return (
          <span
            key={slot}
            style={{...styles.icon, background: CLAUDE_COLORS.accent}}
          >
            C
          </span>
        );
      default:
        return <span key={slot} style={styles.icon} />;
    }
  };

  return (
    <div style={styles.screen}>
      <div style={styles.home}>
        {Array.from({length: HOME_ICONS}, (_, slot) => renderIcon(slot))}
      </div>
      {renderCurrent()}
      <Pointer gestures={GESTURES[Device.Phone]} targets={TARGETS} />
      <span style={styles.homeBar} />
    </div>
  );
};

const styles: Record<string, CSSProperties> = {
  screen: {
    position: 'relative',
    width: PHONE_SCREEN.width,
    height: PHONE_SCREEN.height,
    overflow: 'hidden',
    fontFamily: FONT_SANS,
    background: `linear-gradient(170deg, ${DESKTOP_COLORS.wallpaperTop}, ${DESKTOP_COLORS.wallpaperBottom})`,
  },
  home: {
    position: 'absolute',
    inset: 0,
    padding: '86px 26px 0',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 62px)',
    justifyContent: 'space-between',
    alignContent: 'start',
    rowGap: 34,
  },
  icon: {
    width: 62,
    height: 62,
    borderRadius: 15,
    background: 'rgba(255, 255, 255, 0.35)',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 600,
    color: '#fff',
  },
  app: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    background: APP_COLORS.page,
    color: APP_COLORS.ink,
  },
  statusBar: {
    height: 54,
    flex: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 34px 0',
    fontSize: 16,
    fontWeight: 600,
  },
  title: {
    height: 50,
    flex: 'none',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    fontSize: 21,
    fontWeight: 700,
  },
  tabBar: {
    height: 84,
    flex: 'none',
    borderTop: `1px solid ${APP_COLORS.line}`,
    background: APP_COLORS.panel,
    display: 'flex',
    justifyContent: 'space-around',
    paddingTop: 12,
  },
  tab: {width: 26, height: 26, borderRadius: 7},
  homeBar: {
    position: 'absolute',
    left: '50%',
    bottom: 8,
    width: 140,
    height: 5,
    marginLeft: -70,
    borderRadius: 3,
    background: 'rgba(0, 0, 0, 0.75)',
    zIndex: 6,
  },
};
