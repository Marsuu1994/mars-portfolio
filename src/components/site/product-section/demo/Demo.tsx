import {FIREWORKS_AVOID_PROPS} from '@/components/ui/fireworks/constants';
import type {ProductDemo} from '@/content/productSection';
import {DemoVideo} from './DemoVideo';

interface DemoProps {
  demo: ProductDemo;
}

/**
 * The demo video, with its caption under it, in small mono text (spec
 * CAP-1). On a phone, fireworks keep off it (home.md › FW-1-1).
 */
export const Demo = ({demo: {videos, caption}}: DemoProps) => (
  <figure {...FIREWORKS_AVOID_PROPS} className="m-0 flex flex-col gap-2">
    <DemoVideo videos={videos} />
    <figcaption className="font-mono text-[12px] leading-normal text-ink-muted">
      {caption}
    </figcaption>
  </figure>
);
