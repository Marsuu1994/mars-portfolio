import {drawCircle, drawPath, drawRect} from './common/projectPen';
import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the sketch pen */
const PEN = {
  /** An issue's label, in its pill */
  pill: 'fill-ink-muted font-mono text-[8.5px]',
  /** A passed test's tick */
  pass: 'fill-none stroke-pass stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]',
  /** The code mark over the build */
  code: 'fill-ink font-mono text-[15px] font-medium',
};

/** The three stages, left to right: each a card with its name above and its issue's label in a pill */
const STAGES = [
  {name: 'DESIGN', issue: 'design', left: 18, pillWidth: 62},
  {name: 'SPEC', issue: 'feature-spec', left: 167, pillWidth: 80},
  {name: 'BUILD', issue: 'feature-implement', left: 316, pillWidth: 96},
] as const;
const STAGE = {top: 62, width: 110, height: 134, pillTop: 170};
/** The level the arrows between the stages run at */
const ARROW_ROW = 129;
/** The spec's items, and the build's tests that name them */
const IDS = ['ID-1', 'ID-2', 'ID-3', 'ID-4'];
/** The phone that shows the preview */
const PHONE = {left: 354, top: 238, width: 34, height: 62};
/** The level the way back to the design runs at */
const BACK_ROW = 312;

/** A small text, centred on `centreX` */
const drawCentred = (
  centreX: number,
  top: number,
  content: string,
  className = DRAWING_PEN.label,
) => (
  <text className={className} x={centreX} y={top} textAnchor="middle">
    {content}
  </text>
);

/** The design: a mockup with options A and B, B picked, under a loop of review rounds */
const renderDesign = () => (
  <>
    {drawPath('M34 58C34 22 112 22 112 58', DRAWING_PEN.fineLine)}
    {drawPath(
      arrowHeadPath(112, 58, ArrowHeadDirection.Down),
      DRAWING_PEN.fineLine,
    )}
    {drawCentred(73, 20, 'ROUNDS')}
    {drawRect(28, 72, 90, 86, DRAWING_PEN.quietBox, 3)}
    {drawPath('M28 82H118', DRAWING_PEN.quietLine)}
    {[34, 39, 44].map(dotX => (
      <g key={dotX}>{drawCircle(dotX, 77, 1.3, DRAWING_PEN.softSolid)}</g>
    ))}
    {[
      {letter: 'A', left: 34},
      {letter: 'B', left: 76},
    ].map(({letter, left}) => (
      <g key={letter}>
        {drawRect(left, 90, 36, 58, DRAWING_PEN.quietBox, 2)}
        <text className={DRAWING_PEN.label} x={left + 4} y={101}>
          {letter}
        </text>
        {drawPath(
          `M${left + 5} 113H${left + 31}M${left + 5} 121H${left + 25}M${left + 5} 129H${left + 28}`,
          DRAWING_PEN.quietLine,
        )}
      </g>
    ))}
    {drawPath('M98 140L102 144L109 136', DRAWING_PEN.accentLine)}
  </>
);

/** The spec: a sheet of items, each starting with its ID */
const renderSpec = () => (
  <>
    {IDS.map((id, row) => {
      const top = 90 + row * 18;
      return (
        <g key={id}>
          <text className={DRAWING_PEN.label} x={178} y={top}>
            {id}
          </text>
          {drawPath(
            `M208 ${top - 3}H${row % 2 ? 252 : 264}`,
            row < 2 ? DRAWING_PEN.fineLine : DRAWING_PEN.quietLine,
          )}
        </g>
      );
    })}
  </>
);

/** The build: code, and a passed test for each ID */
const renderBuild = () => (
  <>
    {drawCentred(371, 96, '</>', PEN.code)}
    {IDS.map((id, row) => {
      const top = 118 + row * 13;
      return (
        <g key={id}>
          {drawPath(`M346 ${top - 4}L349 ${top - 1}L354 ${top - 7}`, PEN.pass)}
          <text className={DRAWING_PEN.label} x={360} y={top}>
            {id}
          </text>
        </g>
      );
    })}
  </>
);

/** The preview on a phone, and the dashed way back from it to the next design */
const renderPreview = () => {
  const {left, top, width, height} = PHONE;
  const centreX = left + width / 2;
  const buildBottom = STAGE.top + STAGE.height;
  const designX = STAGES[0].left + STAGE.width / 2;
  return (
    <>
      {drawPath(`M${centreX} ${buildBottom + 6}V${top - 6}`)}
      {drawPath(arrowHeadPath(centreX, top - 5, ArrowHeadDirection.Down))}
      {drawRect(left, top, width, height, DRAWING_PEN.box, 5)}
      {drawRect(left + 4, top + 8, width - 8, height - 18, DRAWING_PEN.wash, 1)}
      {drawRect(left + 8, top + 14, width - 16, 7, DRAWING_PEN.quietBox, 1.5)}
      {drawRect(left + 8, top + 25, width - 16, 7, DRAWING_PEN.quietBox, 1.5)}
      <text
        className={DRAWING_PEN.label}
        x={left - 8}
        y={top + 36}
        textAnchor="end"
      >
        PREVIEW
      </text>
      {drawPath(
        `M${left - 4} ${BACK_ROW}H${designX}V${buildBottom + 8}`,
        DRAWING_PEN.thread,
      )}
      {drawPath(
        arrowHeadPath(designX, buildBottom + 6, ArrowHeadDirection.Up),
        DRAWING_PEN.quietLine,
      )}
      {drawCentred(210, BACK_ROW - 7, 'NEXT ISSUE')}
    </>
  );
};

/**
 * How new UI goes from a design to the preview: three stages, each with its
 * issue's label, the build going down to the preview on a phone, and a
 * dashed way back from the preview to the next design.
 */
export const SpecToPreviewDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
    {STAGES.map(({name, issue, left, pillWidth}) => {
      const centreX = left + STAGE.width / 2;
      return (
        <g key={name}>
          {drawCentred(centreX, STAGE.top - 8, name)}
          {drawRect(
            left,
            STAGE.top,
            STAGE.width,
            STAGE.height,
            DRAWING_PEN.fineBox,
            6,
          )}
          {drawRect(
            centreX - pillWidth / 2,
            STAGE.pillTop,
            pillWidth,
            16,
            DRAWING_PEN.quietBox,
            8,
          )}
          {drawCentred(centreX, STAGE.pillTop + 11, issue, PEN.pill)}
        </g>
      );
    })}
    {drawPath(`M${18 + STAGE.width + 4} ${ARROW_ROW}H${167 - 4}`)}
    {drawPath(arrowHeadPath(167 - 4, ARROW_ROW, ArrowHeadDirection.Right))}
    {drawPath(`M${167 + STAGE.width + 4} ${ARROW_ROW}H${316 - 4}`)}
    {drawPath(arrowHeadPath(316 - 4, ARROW_ROW, ArrowHeadDirection.Right))}
    {renderDesign()}
    {renderSpec()}
    {renderBuild()}
    {renderPreview()}
  </DrawingFrame>
);
