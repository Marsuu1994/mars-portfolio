/**
 * The five shards of cracked text, left to right: each clipped to its piece
 * along slanted, kinked cracks, then nudged under 1.5px and turned under a
 * degree. The fourth is drawn in the softer ink, a shade lighter.
 */
export const SHARD_CLASSES = [
  'text-ink [clip-path:polygon(0_0,24%_0,19%_45%,23%_100%,0_100%)] origin-[10%_50%] translate-x-[-0.6px] translate-y-[0.3px] rotate-[-0.8deg]',
  'text-ink [clip-path:polygon(24%_0,50%_0,45%_38%,19%_45%)] origin-[35%_20%] translate-y-[-1px] rotate-[0.5deg]',
  'text-ink [clip-path:polygon(19%_45%,45%_38%,52%_100%,23%_100%)] origin-[35%_75%] translate-x-[0.3px] translate-y-[0.8px]',
  'text-ink-soft [clip-path:polygon(50%_0,78%_0,72%_60%,52%_100%,45%_38%)] origin-[62%_40%] translate-x-[0.4px] translate-y-[-0.4px] rotate-[-0.5deg]',
  'text-ink [clip-path:polygon(78%_0,100%_0,100%_100%,52%_100%,72%_60%)] origin-[85%_60%] translate-x-[1px] translate-y-[0.3px] rotate-[0.8deg]',
] as const;
