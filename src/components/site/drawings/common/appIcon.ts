/**
 * What the app icons drawn in the drawings share: a rounded square, as on a
 * phone's home screen, in the app's own colours in both themes.
 */

/** An app icon's side, in the drawing's units */
export const APP_ICON_SIZE = 40;
/** The radius of an app icon's corners */
export const APP_ICON_RADIUS = 9.6;

/** Where an app icon sits in its drawing: its top left corner */
export interface AppIconProps {
  left: number;
  top: number;
}
