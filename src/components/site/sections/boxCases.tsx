import type {BoxCase} from '@/components/ui/display-box/boxCase';
import type {DisplayCase} from '@/content/displayCase';
import {DrawingFigure} from '../drawings/DrawingFigure';

/** A box's cases as its display box shows them, each with its drawing drawn */
export const boxCasesOf = (cases: readonly DisplayCase[]): BoxCase[] =>
  cases.map(({title, description, drawing, drawingLabel, href}) => ({
    key: drawingLabel,
    title,
    description,
    drawing: <DrawingFigure drawing={drawing} label={drawingLabel} />,
    href,
  }));
