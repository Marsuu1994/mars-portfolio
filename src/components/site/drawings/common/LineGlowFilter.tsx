import {
  LINE_GLOW_FILTER_ID,
  LINE_GLOW_INNER_BLUR,
  LINE_GLOW_OUTER_BLUR,
  LINE_GLOW_REGION,
} from '../constants';

/**
 * The gold halo every firm line in a drawing carries, drawn once in the page
 * for the `line-glow` utility to name: a tight shadow and a wide one, both
 * centred on the shape, in the theme's halo colours, so the halo follows the
 * theme. The wide one is the shadow of the shape and its tight shadow
 * together, as two CSS `drop-shadow()`s in a row would draw it. It works in
 * sRGB, as a CSS filter does, so the shape's own colour stays as it is.
 */
export const LineGlowFilter = () => (
  <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
    <filter
      id={LINE_GLOW_FILTER_ID}
      filterUnits="userSpaceOnUse"
      {...LINE_GLOW_REGION}
      colorInterpolationFilters="sRGB"
    >
      <feDropShadow
        dx="0"
        dy="0"
        stdDeviation={LINE_GLOW_INNER_BLUR}
        className="[flood-color:var(--line-glow-inner)]"
      />
      <feDropShadow
        dx="0"
        dy="0"
        stdDeviation={LINE_GLOW_OUTER_BLUR}
        className="[flood-color:var(--line-glow-outer)]"
      />
    </filter>
  </svg>
);
