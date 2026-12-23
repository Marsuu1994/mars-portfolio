import type {BoxCase} from '@/components/ui/display-box/boxCase';
import {detailHref} from '@/content/details';
import type {DisplayCase} from '@/content/displayCase';
import {DrawingFigure} from '../drawings/DrawingFigure';

/** A box's cases as its display box shows them, each with its drawing drawn and View more leading to its detail page */
export const boxCasesOf = (cases: readonly DisplayCase[]): BoxCase[] =>
  cases.map(({slug, title, description, drawing, drawingLabel}) => ({
    key: slug,
    href: detailHref(slug),
    title,
    description,
    drawing: <DrawingFigure drawing={drawing} label={drawingLabel} />,
  }));
