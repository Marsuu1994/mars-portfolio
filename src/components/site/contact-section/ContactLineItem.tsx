import {FOCUS_RING} from '@/components/site/page-shell/constants';
import {classNames} from '@/components/ui/classNames';
import type {ContactLine} from '@/content/contactSection';
import {NEW_TAB_PROPS} from './constants';

interface ContactLineItemProps {
  line: ContactLine;
}

/** One way to reach Mars: its name, and below it the address, the line's only link. */
export const ContactLineItem = ({
  line: {name, address, href, opensInNewTab},
}: ContactLineItemProps) => (
  <li className="grid min-w-0 gap-1">
    <span
      className={classNames(
        // A small mono label, like the rail's names
        'font-mono text-[11px] leading-[1.3] font-medium tracking-[0.08em] uppercase',
        'text-ink-muted',
      )}
    >
      {name}
    </span>
    <a
      href={href}
      {...(opensInNewTab ? NEW_TAB_PROPS : {})}
      className={classNames(
        FOCUS_RING,
        // The address in the body's ink, wrapping anywhere rather than overflowing
        'justify-self-start text-[16px] leading-[1.4] [overflow-wrap:anywhere] text-ink no-underline',
        // Underlined at once while pointed at (desktop only: `hover:`)
        'hover:underline hover:underline-offset-4',
      )}
    >
      {address}
    </a>
  </li>
);
