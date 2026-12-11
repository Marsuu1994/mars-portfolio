/**
 * What the app icons drawn in the drawings share: a rounded square, as on a
 * phone's home screen, in the app's own colours in both themes. An icon is
 * drawn at its full size unless a drawing asks for a smaller one, and then
 * every part of it shrinks alike.
 */

/** An app icon's full side, in the drawing's units */
export const APP_ICON_SIZE = 40;
/** The radius of an app icon's corners, at its full size */
const APP_ICON_RADIUS = 9.6;

/** Where an app icon sits in its drawing, and how big it is */
export interface AppIconProps {
  /** Its top left corner */
  left: number;
  top: number;
  /** Its side, when smaller than the full size */
  size?: number;
}

/** How an app icon at `size` scales its full-size parts */
export const appIconScale = (size = APP_ICON_SIZE) => size / APP_ICON_SIZE;

/** The radius of an app icon's corners at `size` */
export const appIconRadius = (size = APP_ICON_SIZE) =>
  APP_ICON_RADIUS * appIconScale(size);

/** A brand's mark drawn on a 24 by 24 square, as simple-icons draws it */
const MARK_SQUARE = 24;
/** Where such a mark sits on a full-size icon: 26 wide, centred */
const MARK_WIDTH = 26;
const MARK_INSET = (APP_ICON_SIZE - MARK_WIDTH) / 2;

/** The transform that places a 24 by 24 mark, centred, on an icon at `left`, `top` and `size` */
export const markTransform = ({left, top, size}: AppIconProps) => {
  const scale = appIconScale(size);
  return `translate(${left + MARK_INSET * scale} ${top + MARK_INSET * scale}) scale(${(MARK_WIDTH / MARK_SQUARE) * scale})`;
};
