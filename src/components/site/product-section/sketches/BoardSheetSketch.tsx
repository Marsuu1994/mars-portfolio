import {SKETCH} from '@/components/ui/sketch/sketchStyles';

const COLUMNS = [0, 1, 2];
const ROWS = [0, 1, 2];
/** The distance between two columns of the board, and where the first starts */
const COLUMN_STEP = 78;
const FIRST_COLUMN_X = 48;
/** The last column holds two cards, the others three */
const LAST_COLUMN = 2;
/** The distance between two rows of the sheet's list, and where the first starts */
const ROW_STEP = 22;
const FIRST_ROW_Y = 106;

/** Placeholder sketch: a sheet laid over a kanban board. */
export const BoardSheetSketch = () => (
  <>
    <rect
      className={SKETCH.quietBox}
      x={34}
      y={70}
      width={250}
      height={180}
      rx={3}
    />
    {COLUMNS.map(column => {
      const columnX = FIRST_COLUMN_X + column * COLUMN_STEP;
      return (
        <g key={column}>
          <rect
            className={SKETCH.wash}
            x={columnX}
            y={92}
            width={66}
            height={144}
            rx={4}
          />
          <rect
            className={SKETCH.quietBox}
            x={columnX + 7}
            y={102}
            width={52}
            height={20}
            rx={3}
          />
          <rect
            className={SKETCH.quietBox}
            x={columnX + 7}
            y={128}
            width={52}
            height={20}
            rx={3}
          />
          {column < LAST_COLUMN && (
            <rect
              className={SKETCH.quietBox}
              x={columnX + 7}
              y={154}
              width={52}
              height={20}
              rx={3}
            />
          )}
        </g>
      );
    })}
    <text className={SKETCH.label} x={48} y={84}>
      BOARD
    </text>
    {/* The sheet, and its shadow */}
    <rect
      className={SKETCH.wash}
      x={156}
      y={44}
      width={210}
      height={150}
      rx={4}
    />
    <rect
      className={SKETCH.box}
      x={150}
      y={38}
      width={210}
      height={150}
      rx={4}
    />
    <rect
      className={SKETCH.solid}
      x={166}
      y={56}
      width={96}
      height={9}
      rx={2}
    />
    <rect
      className={SKETCH.wash}
      x={166}
      y={74}
      width={150}
      height={5}
      rx={2}
    />
    <rect
      className={SKETCH.wash}
      x={166}
      y={84}
      width={120}
      height={5}
      rx={2}
    />
    {ROWS.map(row => {
      const rowY = FIRST_ROW_Y + row * ROW_STEP;
      return (
        <g key={row}>
          <rect
            className={SKETCH.quietBox}
            x={166}
            y={rowY}
            width={12}
            height={12}
            rx={2}
          />
          <rect
            className={SKETCH.wash}
            x={186}
            y={rowY + 3}
            width={110 - row * 20}
            height={6}
            rx={2}
          />
        </g>
      );
    })}
    <rect
      className={SKETCH.accent}
      x={324}
      y={52}
      width={22}
      height={22}
      rx={2}
    />
    <rect
      className={SKETCH.solid}
      x={286}
      y={162}
      width={60}
      height={16}
      rx={8}
    />
  </>
);
