import type {ReactNode} from 'react';
import {classNames} from '../classNames';

interface HeaderBarProps {
  /** What the header shows, from left to right, in one row */
  children: ReactNode;
}

/**
 * The bar fixed across the top of every page: the desk seen through a blur,
 * a hairline below, and a row as wide as the sheet.
 */
export const HeaderBar = ({children}: HeaderBarProps) => (
  <header
    className={classNames(
      // Fixed across the top, above the page and the rail
      'fixed inset-x-0 top-0 z-20 pt-[env(safe-area-inset-top,0px)]',
      // The desk seen through a blur, with a hairline below
      'border-b border-hairline bg-desk-veil backdrop-blur-[10px]',
    )}
  >
    <div
      className={classNames(
        // As wide as the sheet, its parts in one row
        'sheet-column mx-auto flex items-center',
        // Roomier on desktop, tighter on a phone
        'h-14 gap-6 gutter-6 max-phone:h-[50px] max-phone:gap-4 max-phone:gutter-4',
      )}
    >
      {children}
    </div>
  </header>
);
