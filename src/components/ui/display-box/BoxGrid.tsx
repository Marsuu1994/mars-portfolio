import type {ReactNode} from 'react';

interface BoxGridProps {
  /** The display boxes, in order */
  children: ReactNode;
}

/**
 * Display boxes one to a row, and two to a row on a wide desktop, left to
 * right and then top to bottom: all the same width, and the two in a row the
 * same height.
 */
export const BoxGrid = ({children}: BoxGridProps) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-(--box-gap) wide:grid-cols-2">
    {children}
  </div>
);
