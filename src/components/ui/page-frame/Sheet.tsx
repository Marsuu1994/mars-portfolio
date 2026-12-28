import type {ReactNode} from 'react';
import {classNames} from '../classNames';
import {FIREWORKS_SHEET_PROPS} from '../fireworks/constants';

interface SheetProps {
  children: ReactNode;
}

/**
 * The sheet a page's content sits on: the brighter paper in the middle on
 * desktop, above the fireworks, which go off in its margins; on a phone the
 * whole page is one paper.
 */
export const Sheet = ({children}: SheetProps) => (
  <main
    {...FIREWORKS_SHEET_PROPS}
    className={classNames(
      // The sheet: centred, above the fireworks
      'sheet-column relative z-1 mx-auto',
      // Brighter grained paper with a shadow on desktop; on a phone the page is one paper
      'paper-grain bg-sheet sheet:shadow-sheet max-sheet:bg-transparent max-sheet:bg-none',
    )}
  >
    {children}
  </main>
);
