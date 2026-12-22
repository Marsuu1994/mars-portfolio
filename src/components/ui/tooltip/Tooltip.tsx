'use client';

import * as RadixTooltip from '@radix-ui/react-tooltip';
import type {ReactNode} from 'react';
import {classNames} from '../classNames';

export enum TooltipSide {
  Left = 'left',
  Bottom = 'bottom',
}

/** How the label's letters show: as a mono kicker in capitals, or as written */
export enum TooltipCase {
  Capitals = 'capitals',
  AsWritten = 'as-written',
}

interface TooltipProps {
  /** The short label the tooltip shows */
  label: string;
  /** The side of the trigger the tooltip opens on */
  side: TooltipSide;
  /** The gap between the trigger and the tooltip, in pixels */
  sideOffset: number;
  letterCase: TooltipCase;
  /** The element the tooltip names: a link or a button that takes a ref */
  children: ReactNode;
}

/** Slide in from the side the tooltip opens on (`src/app/globals.css › tooltip-in`). */
const SHIFT_BY_SIDE: Record<TooltipSide, string> = {
  [TooltipSide.Left]: '[--tooltip-shift-x:4px]',
  [TooltipSide.Bottom]: '[--tooltip-shift-y:-4px]',
};

const CASE_CLASS: Record<TooltipCase, string> = {
  [TooltipCase.Capitals]: 'uppercase tracking-[0.06em]',
  [TooltipCase.AsWritten]: '',
};

/**
 * A small label that shows while a pointer rests on its trigger or the
 * trigger has keyboard focus, at once (Radix Tooltip). A device that can't
 * hover, such as a phone, never shows it.
 * It goes as soon as the pointer leaves the trigger, as a label drawn on
 * hover does, rather than staying open while the pointer heads for it.
 * Each tooltip brings its own provider, since Radix's throws without one.
 */
export const Tooltip = ({
  label,
  side,
  sideOffset,
  letterCase,
  children,
}: TooltipProps) => (
  <RadixTooltip.Provider
    delayDuration={0}
    skipDelayDuration={0}
    disableHoverableContent
  >
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={sideOffset}
          className={classNames(
            SHIFT_BY_SIDE[side],
            CASE_CLASS[letterCase],
            // A small label on the sheet's paper, edged with a hairline
            'z-30 rounded-[2px] border border-hairline bg-sheet px-2 py-[3px]',
            'font-mono text-[11px] leading-[1.4] whitespace-nowrap text-ink select-none',
            // Fades in and out over 0.2 s
            'animate-tooltip-in data-[state=closed]:animate-tooltip-out',
            // Never on a screen that can't hover
            '[@media(hover:none)]:hidden',
          )}
        >
          {label}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  </RadixTooltip.Provider>
);
