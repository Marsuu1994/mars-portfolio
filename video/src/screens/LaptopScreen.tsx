import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {Board} from '../board/Board';
import {ClaudeChat} from '../chat/ClaudeChat';
import {
  APP_COLORS,
  CLAUDE_COLORS,
  DESKTOP_COLORS,
  FONT_MONO,
  FONT_SANS,
  LAPTOP_SCREEN,
} from '../constants';
import {fadeIn} from '../motion';
import {Device, GESTURES, Screen, Target, screenAt} from '../timeline';
import {Pointer, type Point} from './Pointer';

/** Where the cursor clicks, in screen pixels: the dock's icons and the first card. */
const TARGETS: Record<Target, Point> = {
  [Target.Browser]: {x: 607, y: 763},
  [Target.Claude]: {x: 673, y: 763},
  [Target.FirstCard]: {x: 600, y: 214},
  [Target.HomeBar]: {x: 640, y: 790},
};
const CURSOR_REST: Point = {x: 980, y: 560};
const WINDOW = {left: 110, top: 44, width: 1060, height: 640};
const SIDEBAR_ITEMS = ['Board', 'Plan', 'Projects', 'Priorities'];

/**
 * The laptop's screen, at 1280×800: the desktop with its menu bar and dock, the
 * browser window with Mars Workbench, and the Claude app's window.
 */
export const LaptopScreen = () => {
  const frame = useCurrentFrame();
  const current = screenAt(Device.Laptop, frame);

  const renderWindow = (children: ReactNode, address?: string) => (
    <div style={{...styles.window, ...fadeIn(frame, current.frame, 10)}}>
      <div style={styles.titleBar}>
        {[0, 1, 2].map(index => (
          <i key={index} style={styles.light} />
        ))}
        {address ? <span style={styles.address}>{address}</span> : null}
      </div>
      <div
        style={{flex: 1, minHeight: 0, display: 'flex', position: 'relative'}}
      >
        {children}
      </div>
    </div>
  );

  const renderWorkbench = (hasPlan: boolean) => (
    <>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>Mars Workbench</div>
        {SIDEBAR_ITEMS.map((item, index) => (
          <span
            key={item}
            style={index === 0 ? styles.sidebarCurrent : styles.sidebarItem}
          >
            {item}
          </span>
        ))}
      </aside>
      <Board device={Device.Laptop} hasPlan={hasPlan} />
    </>
  );

  const renderCurrent = () => {
    switch (current.screen) {
      case Screen.Home:
        return null;
      case Screen.EmptyBoard:
        return renderWindow(renderWorkbench(false), 'workbench · /kanban');
      case Screen.Board:
        return renderWindow(renderWorkbench(true), 'workbench · /kanban');
      case Screen.Claude:
        return renderWindow(<ClaudeChat device={Device.Laptop} />);
      default: {
        const unhandled: never = current.screen;
        throw new Error(`Unknown screen: ${String(unhandled)}`);
      }
    }
  };

  return (
    <div style={styles.screen}>
      <div style={styles.menuBar}>
        <b>●</b>
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span style={{marginLeft: 'auto'}}>[time]</span>
      </div>
      {renderCurrent()}
      <div style={styles.dock}>
        <span style={styles.icon} />
        <span style={{...styles.icon, ...styles.browserIcon}} />
        <span style={{...styles.icon, ...styles.claudeIcon}}>C</span>
        <span style={styles.icon} />
      </div>
      <Pointer
        gestures={GESTURES[Device.Laptop]}
        targets={TARGETS}
        restingAt={CURSOR_REST}
      />
    </div>
  );
};

const styles: Record<string, CSSProperties> = {
  screen: {
    position: 'relative',
    width: LAPTOP_SCREEN.width,
    height: LAPTOP_SCREEN.height,
    overflow: 'hidden',
    fontFamily: FONT_SANS,
    background: `linear-gradient(160deg, ${DESKTOP_COLORS.wallpaperTop}, ${DESKTOP_COLORS.wallpaperBottom})`,
  },
  menuBar: {
    position: 'absolute',
    inset: '0 0 auto 0',
    height: 26,
    zIndex: 3,
    background: DESKTOP_COLORS.menuBar,
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    padding: '0 16px',
    fontSize: 13,
    fontWeight: 500,
    color: DESKTOP_COLORS.text,
  },
  window: {
    position: 'absolute',
    ...WINDOW,
    borderRadius: 12,
    overflow: 'hidden',
    background: '#fff',
    boxShadow:
      '0 0 0 1px rgba(0, 0, 0, 0.12), 0 30px 60px -20px rgba(0, 0, 0, 0.45)',
    display: 'flex',
    flexDirection: 'column',
  },
  titleBar: {
    height: 40,
    flex: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '0 14px',
    background: DESKTOP_COLORS.titleBar,
    borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
  },
  light: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    background: 'rgba(0, 0, 0, 0.16)',
  },
  address: {
    marginLeft: 20,
    flex: 1,
    maxWidth: 460,
    height: 24,
    borderRadius: 7,
    background: DESKTOP_COLORS.address,
    fontFamily: FONT_MONO,
    fontSize: 12,
    lineHeight: '24px',
    color: DESKTOP_COLORS.addressText,
    padding: '0 10px',
  },
  sidebar: {
    width: 190,
    flex: 'none',
    background: APP_COLORS.panel,
    borderRight: '1px solid rgba(24, 31, 47, 0.08)',
    padding: '18px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 13,
    color: APP_COLORS.muted,
  },
  logo: {
    fontWeight: 700,
    fontSize: 14,
    marginBottom: 14,
    color: APP_COLORS.ink,
  },
  sidebarItem: {padding: '7px 10px', borderRadius: 6},
  sidebarCurrent: {
    padding: '7px 10px',
    borderRadius: 6,
    background: APP_COLORS.selected,
    color: APP_COLORS.ink,
    fontWeight: 600,
  },
  dock: {
    position: 'absolute',
    left: '50%',
    bottom: 10,
    transform: 'translateX(-50%)',
    zIndex: 5,
    display: 'flex',
    gap: 12,
    padding: '9px 12px',
    borderRadius: 20,
    background: DESKTOP_COLORS.dock,
    boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.4)',
  },
  icon: {
    width: 54,
    height: 54,
    borderRadius: 13,
    background: DESKTOP_COLORS.icon,
    display: 'grid',
    placeItems: 'center',
    fontWeight: 600,
    color: '#fff',
  },
  browserIcon: {
    background: `radial-gradient(circle, #fff 0 22%, ${DESKTOP_COLORS.browser} 23% 100%)`,
  },
  claudeIcon: {background: CLAUDE_COLORS.accent},
};
