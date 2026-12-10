import type {ReactNode} from 'react';

/** One case as a display box shows it: its drawing, already drawn, and its text */
export interface BoxCase {
  /** Tells the box's cases apart */
  key: string;
  drawing: ReactNode;
  title: string;
  /** Any length: the box cuts it at two lines */
  description: string;
  /** The thing's own page, if it has one yet */
  href?: string;
}
