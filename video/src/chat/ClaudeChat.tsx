import type {CSSProperties} from 'react';
import {useCurrentFrame} from 'remotion';
import {
  APP_COLORS,
  CLAUDE_COLORS,
  FADE_FRAMES,
  FONT_MONO,
  FONT_SANS,
} from '../constants';
import {Grow} from '../Grow';
import {fadeIn, progress} from '../motion';
import {Device} from '../timeline';
import {Speaker, TRANSCRIPT, type ChatLine} from './transcript';

interface ClaudeChatProps {
  device: Device;
}

const MESSAGE_GAP = 16;
/** How far down the chat the oldest lines fade out as they are pushed up. */
const TOP_FADE = 48;

/** Placeholder bars for Claude's longer replies, as fractions of the line. */
const REPLY_BARS = [0.94, 0.78];

/** The kinds of work in the plan card, with their colours. */
const PLAN_ROWS = [
  {kind: 'Habit', color: APP_COLORS.habit, width: 0.6},
  {kind: 'Habit', color: APP_COLORS.habit, width: 0.46},
  {kind: 'Project', color: APP_COLORS.project, width: 0.54},
  {kind: 'One-off', color: APP_COLORS.oneOff, width: 0.4},
];

/**
 * A stand-in for the Claude app with the beat 3 chat in it: the laptop gets the
 * desktop app's sidebar and centred column, the phone the mobile app's full
 * width. The final video redraws both from the owner's recording.
 */
export const ClaudeChat = ({device}: ClaudeChatProps) => {
  const frame = useCurrentFrame();
  const isPhone = device === Device.Phone;
  const shown = TRANSCRIPT.filter(chatLine => chatLine.frame <= frame);

  const renderBar = (width: number, key: number) => (
    <div
      key={key}
      style={{
        height: 9,
        width: `${width * 100}%`,
        borderRadius: 5,
        background: CLAUDE_COLORS.line,
      }}
    />
  );

  const renderPlan = () => (
    <div style={styles.plan}>
      {PLAN_ROWS.map((row, index) => (
        <div key={index} style={styles.planRow}>
          <div
            style={{
              width: 4,
              height: 16,
              borderRadius: 2,
              background: row.color,
            }}
          />
          <span style={{width: 64}}>{row.kind}</span>
          {renderBar(row.width, index)}
        </div>
      ))}
    </div>
  );

  const renderMessage = (chatLine: ChatLine) => {
    const motion = fadeIn(frame, chatLine.frame, 8);
    switch (chatLine.speaker) {
      case Speaker.Owner:
        return (
          <div style={{...styles.ownerBubble, ...motion}}>{chatLine.text}</div>
        );
      case Speaker.Tool:
        return (
          <div style={{...styles.tool, ...motion}}>
            <span style={styles.toolMark} />
            {chatLine.text}
          </div>
        );
      case Speaker.Claude:
        return (
          <div style={{...styles.reply, ...motion}}>
            <span style={{color: CLAUDE_COLORS.muted}}>{chatLine.text}</span>
            {chatLine.showsPlan ? renderPlan() : REPLY_BARS.map(renderBar)}
          </div>
        );
      default: {
        const unhandled: never = chatLine.speaker;
        throw new Error(`Unknown speaker: ${String(unhandled)}`);
      }
    }
  };

  // Each new line grows in at the bottom, pushing the earlier ones up and out under the top fade.
  const renderLine = (chatLine: ChatLine) => (
    <Grow
      key={chatLine.frame}
      shown={progress(frame, chatLine.frame, FADE_FRAMES)}
      gap={MESSAGE_GAP}
    >
      {renderMessage(chatLine)}
    </Grow>
  );

  const renderSidebar = () => (
    <aside style={styles.sidebar}>
      <b style={{color: CLAUDE_COLORS.ink, fontSize: 16, marginBottom: 10}}>
        Claude
      </b>
      <span style={{color: CLAUDE_COLORS.ink}}>+ New chat</span>
      {[0.8, 0.64, 0.72].map(renderBar)}
    </aside>
  );

  return (
    <div style={{...styles.app, flexDirection: isPhone ? 'column' : 'row'}}>
      {isPhone ? null : renderSidebar()}
      <div style={styles.main}>
        <div style={{...styles.header, paddingTop: isPhone ? 54 : 0}}>
          [chat title]
        </div>
        <div
          style={{
            ...styles.messages,
            padding: isPhone ? '0 16px 10px' : '0 0 12px',
          }}
        >
          {shown.map(renderLine)}
        </div>
        <div style={{...styles.input, marginBottom: isPhone ? 30 : 18}}>
          Reply to Claude…
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, CSSProperties> = {
  app: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    background: CLAUDE_COLORS.page,
    color: CLAUDE_COLORS.ink,
    fontFamily: FONT_SANS,
    fontSize: 15,
    lineHeight: 1.5,
  },
  sidebar: {
    width: 230,
    flex: 'none',
    background: CLAUDE_COLORS.sidebar,
    borderRight: `1px solid ${CLAUDE_COLORS.line}`,
    padding: '16px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    fontSize: 13,
    color: CLAUDE_COLORS.muted,
  },
  main: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    height: 50,
    flex: 'none',
    boxSizing: 'content-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    color: CLAUDE_COLORS.muted,
  },
  messages: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    gap: MESSAGE_GAP,
    maskImage: `linear-gradient(to bottom, transparent, black ${TOP_FADE}px)`,
    width: '100%',
    maxWidth: 640,
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  ownerBubble: {
    alignSelf: 'flex-end',
    maxWidth: '80%',
    background: CLAUDE_COLORS.bubble,
    padding: '10px 14px',
    borderRadius: 14,
  },
  tool: {
    alignSelf: 'flex-start',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: FONT_MONO,
    fontSize: 12,
    color: CLAUDE_COLORS.muted,
    border: `1px solid ${CLAUDE_COLORS.line}`,
    borderRadius: 8,
    padding: '7px 10px',
    background: CLAUDE_COLORS.card,
  },
  toolMark: {
    width: 8,
    height: 8,
    borderRadius: 2,
    background: APP_COLORS.primary,
  },
  reply: {
    alignSelf: 'flex-start',
    width: '96%',
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
  },
  plan: {
    border: `1px solid ${CLAUDE_COLORS.line}`,
    borderRadius: 10,
    padding: '10px 12px',
    display: 'grid',
    gap: 8,
    background: CLAUDE_COLORS.card,
  },
  planRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontFamily: FONT_MONO,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: CLAUDE_COLORS.muted,
  },
  input: {
    flex: 'none',
    alignSelf: 'center',
    width: 'calc(100% - 40px)',
    maxWidth: 640,
    minHeight: 58,
    border: `1px solid ${CLAUDE_COLORS.line}`,
    borderRadius: 16,
    background: CLAUDE_COLORS.card,
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    boxSizing: 'border-box',
    color: CLAUDE_COLORS.muted,
    fontSize: 14,
  },
};
