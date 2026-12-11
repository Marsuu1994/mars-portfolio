import {type AppIconProps, markTransform} from './appIcon';
import {AppIconTile} from './AppIconTile';

/** Gemini's spark, drawn on a 24 by 24 square (simple-icons 16.40.0, CC0) */
const GEMINI_MARK =
  'M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81';

/** Gemini's app icon: a white tile, outlined so it shows on paper, with Gemini's violet spark. */
export const GeminiIcon = (props: AppIconProps) => (
  <AppIconTile
    {...props}
    tileClassName="fill-gemini-tile"
    markClassName="fill-gemini-mark"
    mark={GEMINI_MARK}
    markTransform={markTransform(props)}
    outlined
  />
);
