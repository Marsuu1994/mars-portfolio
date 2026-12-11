import {DrawingFrame} from '../DrawingFrame';
import type {DrawingProps} from '../drawingProps';
import {
  HeadDirection,
  PEN,
  drawBox,
  drawHead,
  drawLines,
  drawPath,
  drawRect,
  drawText,
  FIGURE_CANVAS,
  PHONE_FIGURE_WIDTH,
} from '../common/figurePen';

/** Chase Commerce Center: one shell that loads each part at runtime per merchant entitlement */
const COMMERCE_CENTER_FIGURE = {
  whoItServes: 'WHO IT SERVES',
  segments: ['Small business', 'Mid-market', 'Enterprise', 'Several countries'],
  shell: 'Shell',
  shellDoes: [
    'reads each merchant’s entitlements,',
    'loads each part at runtime',
  ],
  parts: ['Onboarding', 'Payments', 'Transactions', 'Dashboards', 'Users'],
  onboardingNote: [
    'Onboarding: one entry point that says',
    'where you stand and what to do next',
  ],
  componentLibrary: 'Shared component library and design tokens',
  backendForFrontend: 'Backend-for-frontend',
  caption: 'Domain services, across the payment stacks',
} as const;

/** How many domain services the bottom row draws */
const SERVICE_COUNT = 26;

const {
  whoItServes,
  segments,
  shell,
  shellDoes,
  parts,
  onboardingNote,
  componentLibrary,
  backendForFrontend,
  caption,
} = COMMERCE_CENTER_FIGURE;

/** One part the shell loads: the first, Onboarding, solid, the rest boxes. */
const drawPart = (
  left: number,
  top: number,
  width: number,
  height: number,
  label: string,
  isFirst: boolean,
) =>
  isFirst ? (
    <>
      {drawRect(left, top, width, height, PEN.solid)}
      {drawText(
        left + width / 2,
        top + height / 2 + 4,
        label,
        PEN.onSolid,
        'middle',
      )}
    </>
  ) : (
    drawBox(left, top, width, height, label)
  );

/** On desktop: the four kinds of user in a row, the shell's parts in a row, the services in a row. */
const drawWide = () => (
  <>
    {drawText(24, 26, whoItServes, PEN.tag)}
    {segments.map((label, index) => (
      <g key={label}>
        {drawBox(24 + index * 152, 36, 140, 26, label, PEN.quietBox)}
      </g>
    ))}
    {drawPath('M320 64V80', PEN.way)}
    {drawHead(320, 81, HeadDirection.Down)}
    {drawRect(24, 86, 592, 116, PEN.shell, 4)}
    {drawText(40, 108, shell, PEN.heading)}
    {drawText(80, 108, shellDoes.join(' '))}
    {parts.map((label, index) => (
      <g key={label}>
        {drawPart(40 + index * 114, 122, 102, 30, label, index === 0)}
      </g>
    ))}
    {drawText(40, 186, onboardingNote.join(' '), PEN.note)}
    {drawRect(24, 214, 592, 28, PEN.box)}
    {drawText(320, 232, componentLibrary, PEN.word, 'middle')}
    {drawRect(24, 250, 592, 28, PEN.box)}
    {drawText(320, 268, backendForFrontend, PEN.word, 'middle')}
    {Array.from({length: SERVICE_COUNT}, (_, i) => (
      <rect
        key={i}
        className={PEN.service}
        x={26 + i * 22.6}
        y={290}
        width={16}
        height={16}
        rx={2.5}
      />
    ))}
    {drawText(24, 330, caption, PEN.caption)}
  </>
);

/** On a phone: the kinds of user two by two, the parts in two rows, the services in two rows. */
const drawNarrow = () => (
  <>
    {drawText(12, 22, whoItServes, PEN.tag)}
    {segments.map((label, index) => (
      <g key={label}>
        {drawBox(
          12 + (index % 2) * 152,
          32 + Math.floor(index / 2) * 32,
          144,
          26,
          label,
          PEN.quietBox,
        )}
      </g>
    ))}
    {drawPath('M160 92V108', PEN.way)}
    {drawHead(160, 109, HeadDirection.Down)}
    {drawRect(12, 114, 296, 184, PEN.shell, 4)}
    {drawText(24, 136, shell, PEN.heading)}
    {drawLines(24, 154, shellDoes, PEN.word, 16)}
    {parts.map((label, index) => (
      <g key={label}>
        {drawPart(
          24 + (index % 3) * 92,
          182 + Math.floor(index / 3) * 36,
          88,
          30,
          label,
          index === 0,
        )}
      </g>
    ))}
    {drawLines(24, 268, onboardingNote, PEN.note, 15)}
    {drawRect(12, 308, 296, 28, PEN.box)}
    {drawText(160, 326, componentLibrary, PEN.word, 'middle')}
    {drawRect(12, 344, 296, 28, PEN.box)}
    {drawText(160, 362, backendForFrontend, PEN.word, 'middle')}
    {Array.from({length: SERVICE_COUNT}, (_, i) => (
      <rect
        key={i}
        className={PEN.service}
        x={13 + (i % 13) * 22.8}
        y={382 + Math.floor(i / 13) * 22}
        width={16}
        height={16}
        rx={2.5}
      />
    ))}
    {drawText(12, 448, caption, PEN.caption)}
  </>
);

/** The Platform case's complexity figure: Chase Commerce Center, one drawing with no Before or After. */
export const CommerceCenterFigure = ({label}: DrawingProps) => (
  <DrawingFrame
    label={label}
    {...FIGURE_CANVAS}
    phone={{width: PHONE_FIGURE_WIDTH, height: 462, content: drawNarrow()}}
  >
    {drawWide()}
  </DrawingFrame>
);
