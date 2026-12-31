/** Where the building site's parts sit, for the backdrop and the parts that move alike. */
import type {SiteLayout} from './constants';

/** The crane is far behind, so it is faint */
export const CRANE_OPACITY = 0.38;
export const CRATE_HEIGHT = 17;

/** The floor of the pit the diggers stand in */
export const pitFloorOf = ({groundY, scale}: SiteLayout) =>
  groundY + 34 * scale * 0.92;

/** The top of the pile rig */
export const rigTopOf = ({groundY}: SiteLayout) => groundY - 176;

/** The crane's mast, the height of its jib, and the jib's two ends */
export const craneOf = ({width}: SiteLayout) => ({
  mastX: width - 66,
  jibY: 44,
  tipX: 440,
  backX: width - 8,
});
