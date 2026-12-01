'use client';

import * as RadixToast from '@radix-ui/react-toast';
import {classNames} from '../classNames';

interface ToastProps {
  /** The one short line the banner reads */
  message: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the banner sits in the window: the place is the page's to choose */
  positionClassName: string;
}

/**
 * A small banner that says one thing and goes (Radix Toast). It can't be
 * pressed or swiped, and it doesn't time itself: `useTimedToast` opens it
 * and closes it, so that showing it again starts its time again.
 */
export const Toast = ({
  message,
  open,
  onOpenChange,
  positionClassName,
}: ToastProps) => (
  <RadixToast.Provider duration={Infinity}>
    <RadixToast.Root
      open={open}
      onOpenChange={onOpenChange}
      className={classNames(
        // A dark label with the paper's colour for its text
        'rounded-[2px] bg-ink px-3 py-[7px]',
        'font-mono text-[12px] leading-none whitespace-nowrap text-sheet',
        // Fades in and out over 0.2 s
        'animate-toast-in data-[state=closed]:animate-toast-out',
      )}
    >
      <RadixToast.Description>{message}</RadixToast.Description>
    </RadixToast.Root>
    <RadixToast.Viewport
      className={classNames(
        positionClassName,
        // Above the page and the header, and never in the way of a press
        'pointer-events-none fixed z-40 m-0 list-none p-0',
      )}
    />
  </RadixToast.Provider>
);
