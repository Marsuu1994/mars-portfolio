import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {APP_COLORS, FADE_FRAMES, FONT_MONO, FONT_SANS} from '../constants';
import {Grow} from '../Grow';
import {fadeIn, progress} from '../motion';
import {Device, TICK_FRAMES} from '../timeline';

interface BoardProps {
  device: Device;
  /** False before Claude makes the plan: the board's empty state. */
  hasPlan: boolean;
}

enum CardKind {
  Habit = 'habit',
  Project = 'project',
  OneOff = 'oneOff',
}

const CARD_LABEL: Record<CardKind, string> = {
  [CardKind.Habit]: 'Habit',
  [CardKind.Project]: 'Project',
  [CardKind.OneOff]: 'One-off',
};

const CARD_COLOR: Record<CardKind, string> = {
  [CardKind.Habit]: APP_COLORS.habit,
  [CardKind.Project]: APP_COLORS.project,
  [CardKind.OneOff]: APP_COLORS.oneOff,
};

/** Today's cards; the first ones are ticked off in daily use, in order. */
const TODAY_CARDS = [
  {kind: CardKind.Habit, width: 0.7},
  {kind: CardKind.Project, width: 0.64},
  {kind: CardKind.Habit, width: 0.52},
  {kind: CardKind.OneOff, width: 0.44},
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Today', 'Fri', 'Sat', 'Sun'];
const PHONE_DAYS = 4;
const TODAY = 'Today';
/** Frames between a card's tick and its move to Done. */
const MOVE_AFTER_TICK_FRAMES = 24;
/** Frames the cards below a moved card take to close the space it leaves. */
const CLOSE_GAP_FRAMES = 10;
const CARD_GAP = 10;
const RING_RADIUS = 15;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/**
 * A stand-in for Mars Workbench's board: the empty state before the plan, then
 * the week's rings and today's cards. Daily use ticks cards off and grows
 * today's ring. The final video shows real screenshots and recordings here.
 */
export const Board = ({device, hasPlan}: BoardProps) => {
  const frame = useCurrentFrame();
  const isPhone = device === Device.Phone;
  // On the phone the cards sit on the page itself, so they take the panel colour.
  const cardSurface = {
    background: isPhone ? APP_COLORS.panel : APP_COLORS.page,
  };
  const tickedCount = TICK_FRAMES.filter(
    tickFrame => tickFrame <= frame,
  ).length;

  const renderBar = (width: number) => (
    <div
      style={{
        height: 10,
        width: `${width * 100}%`,
        borderRadius: 5,
        background: APP_COLORS.line,
      }}
    />
  );

  const renderEmptyState = () => (
    <div style={styles.empty}>
      <div style={styles.emptyIcon}>
        {[0, 1, 2, 3].map(index => (
          <div
            key={index}
            style={{border: `3px solid ${APP_COLORS.ink}`, borderRadius: 6}}
          />
        ))}
      </div>
      <h4 style={{margin: 0, fontSize: 23, fontWeight: 700}}>No active plan</h4>
      <p style={{margin: 0, color: APP_COLORS.muted}}>
        [the real empty state, from a screenshot]
      </p>
      <span style={styles.emptyButton}>Create a plan</span>
    </div>
  );

  const renderRing = (fraction: number) => (
    <svg viewBox="0 0 36 36" width={34} height={34}>
      <circle
        cx={18}
        cy={18}
        r={RING_RADIUS}
        fill="none"
        stroke={APP_COLORS.line}
        strokeWidth={4}
      />
      <circle
        cx={18}
        cy={18}
        r={RING_RADIUS}
        fill="none"
        stroke={APP_COLORS.habit}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={`${fraction * RING_LENGTH} ${RING_LENGTH}`}
        transform="rotate(-90 18 18)"
      />
    </svg>
  );

  const renderDay = (day: string) => {
    if (day !== TODAY) {
      return (
        <div key={day} style={styles.day}>
          {day}
          {renderRing(0)}
        </div>
      );
    }
    const doneFraction =
      TICK_FRAMES.reduce(
        (total, tickFrame) => total + progress(frame, tickFrame),
        0,
      ) / TODAY_CARDS.length;
    return (
      <div key={day} style={styles.today}>
        {renderRing(doneFraction)}
        <div style={{display: 'grid', gap: 3}}>
          <b style={{fontFamily: FONT_SANS, fontSize: 13}}>Today</b>
          <span>
            {tickedCount} of {TODAY_CARDS.length} done
          </span>
        </div>
      </div>
    );
  };

  const renderCard = (card: (typeof TODAY_CARDS)[number], index: number) => {
    const tickFrame = TICK_FRAMES[index];
    const isTicked = tickFrame !== undefined && frame >= tickFrame;
    const moved =
      tickFrame === undefined
        ? 0
        : progress(frame, tickFrame + MOVE_AFTER_TICK_FRAMES);
    // Once the card has faded out, the cards below it move up into its place.
    const closed =
      tickFrame === undefined
        ? 0
        : progress(
            frame,
            tickFrame + MOVE_AFTER_TICK_FRAMES + FADE_FRAMES,
            CLOSE_GAP_FRAMES,
          );
    return (
      <Grow key={index} shown={1 - closed} gap={CARD_GAP}>
        <div
          style={{
            ...styles.card,
            ...cardSurface,
            borderLeftColor: CARD_COLOR[card.kind],
            opacity: 1 - moved,
            transform: `translateY(${-24 * moved}px) scale(${1 - 0.06 * moved})`,
          }}
        >
          <span style={{...styles.kind, color: CARD_COLOR[card.kind]}}>
            {CARD_LABEL[card.kind]}
          </span>
          {renderBar(card.width)}
          <span
            style={{
              ...styles.mark,
              background: isTicked ? APP_COLORS.done : 'transparent',
              borderColor: isTicked ? APP_COLORS.done : APP_COLORS.line,
            }}
          />
        </div>
      </Grow>
    );
  };

  const renderDoneCard = (tickFrame: number, index: number) => {
    const card = TODAY_CARDS[index];
    return (
      <div
        key={tickFrame}
        style={{
          ...styles.card,
          borderLeftColor: CARD_COLOR[card.kind],
          ...fadeIn(frame, tickFrame + MOVE_AFTER_TICK_FRAMES, 10),
        }}
      >
        <span style={{...styles.kind, color: CARD_COLOR[card.kind]}}>
          {CARD_LABEL[card.kind]}
        </span>
        {renderBar(card.width)}
      </div>
    );
  };

  const renderColumn = (title: string, note: string, children: ReactNode) => (
    <div style={isPhone ? styles.phoneColumn : styles.column}>
      <h5 style={styles.columnTitle}>
        {title} <em style={styles.columnNote}>{note}</em>
      </h5>
      {children}
    </div>
  );

  const renderPlan = () => (
    <div
      style={{
        ...styles.board,
        padding: isPhone ? '4px 16px 12px' : '18px 20px',
      }}
    >
      <div style={{display: 'flex', gap: isPhone ? 4 : 8}}>
        {(isPhone ? WEEK_DAYS.slice(0, PHONE_DAYS) : WEEK_DAYS).map(renderDay)}
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: isPhone ? 'column' : 'row',
          gap: 14,
        }}
      >
        {renderColumn('Todo', 'Today', TODAY_CARDS.map(renderCard))}
        {isPhone
          ? null
          : renderColumn('Done', 'This week', TICK_FRAMES.map(renderDoneCard))}
      </div>
    </div>
  );

  return (
    <div style={styles.page}>{hasPlan ? renderPlan() : renderEmptyState()}</div>
  );
};

const styles: Record<string, CSSProperties> = {
  page: {
    position: 'relative',
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: 'flex',
    background: APP_COLORS.page,
    color: APP_COLORS.ink,
    fontFamily: FONT_SANS,
    fontSize: 15,
  },
  empty: {
    margin: 'auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    textAlign: 'center',
    maxWidth: 300,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 6,
    opacity: 0.2,
  },
  emptyButton: {
    marginTop: 6,
    borderRadius: 10,
    border: `1.5px solid ${APP_COLORS.ink}`,
    padding: '11px 18px',
    fontWeight: 600,
    fontSize: 14,
  },
  board: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  day: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    fontFamily: FONT_MONO,
    fontSize: 11,
    color: APP_COLORS.muted,
    padding: '8px 0',
  },
  today: {
    flex: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    border: `1.5px solid ${APP_COLORS.ink}`,
    borderRadius: 10,
    fontFamily: FONT_MONO,
    fontSize: 11,
    padding: '8px 0',
  },
  column: {
    flex: 1,
    minWidth: 0,
    background: APP_COLORS.panel,
    borderRadius: 12,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: CARD_GAP,
  },
  phoneColumn: {display: 'flex', flexDirection: 'column', gap: CARD_GAP},
  columnTitle: {
    margin: '0 0 2px',
    fontSize: 13,
    fontWeight: 600,
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  columnNote: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontStyle: 'normal',
    color: APP_COLORS.muted,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  card: {
    position: 'relative',
    background: APP_COLORS.page,
    borderRadius: 10,
    padding: '10px 12px 10px 14px',
    borderLeft: '4px solid transparent',
    display: 'grid',
    gap: 7,
  },
  kind: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  mark: {
    position: 'absolute',
    right: 10,
    bottom: 9,
    width: 18,
    height: 18,
    borderRadius: '50%',
    border: '1.5px solid',
    boxSizing: 'border-box',
  },
};
