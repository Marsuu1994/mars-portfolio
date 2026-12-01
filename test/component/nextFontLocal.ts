/**
 * Stands in for `next/font/local` in component tests: Next's compiler turns a
 * font loader into a class name at build time, and Vitest has no such step.
 * The text then falls back to the font's fallbacks.
 */
export default function localFont() {
  return {className: '', style: {}, variable: ''};
}
