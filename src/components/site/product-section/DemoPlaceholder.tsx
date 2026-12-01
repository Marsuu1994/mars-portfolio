import {classNames} from '@/components/ui/classNames';
import {DEMO_PLACEHOLDER_LABEL} from '@/content/productSection';

/** The frame that keeps the demo's place until the demo is designed (#21). */
export const DemoPlaceholder = () => (
  <div
    className={classNames(
      // A dashed frame: wider than tall on desktop, taller than wide on a phone
      'grid aspect-[16/10] place-items-center rounded-[3px] border border-dashed border-edge max-sheet:aspect-[4/5]',
      // Its one word, as a faint mono label
      'font-mono text-[11px] leading-[1.4] tracking-[0.06em] text-ink-faint uppercase',
    )}
  >
    {DEMO_PLACEHOLDER_LABEL}
  </div>
);
