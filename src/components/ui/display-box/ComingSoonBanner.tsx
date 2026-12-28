'use client';

import {type ReactNode, createContext, useContext} from 'react';
import {Toast} from '../toast/Toast';
import {useTimedToast} from '../toast/useTimedToast';
import {COMING_SOON_LABEL, COMING_SOON_MS} from './constants';

/** Shows the page's one Coming soon banner, or starts its time again. */
const ShowBannerContext = createContext<(() => void) | null>(null);

interface ComingSoonBannerProps {
  children: ReactNode;
}

/**
 * The page's one Coming soon banner, below the header in the middle of the
 * window. Every display box under it shares it, so only one banner shows at
 * a time, whichever section's View more was pressed.
 */
export const ComingSoonBanner = ({children}: ComingSoonBannerProps) => {
  const {open, setOpen, show} = useTimedToast(COMING_SOON_MS);

  return (
    <ShowBannerContext value={show}>
      {children}
      <Toast
        message={COMING_SOON_LABEL}
        open={open}
        onOpenChange={setOpen}
        // Below the header, in the middle of the window's width
        positionClassName="top-below-header left-1/2 -translate-x-1/2"
      />
    </ShowBannerContext>
  );
};

/** The function that shows the Coming soon banner of the page around it. */
export const useShowComingSoon = () => {
  const show = useContext(ShowBannerContext);
  if (!show) {
    throw new Error('A View more with no page needs a ComingSoonBanner');
  }
  return show;
};
