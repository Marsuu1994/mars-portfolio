import {APP_ICON_SIZE, type AppIconProps, appIconRadius} from './appIcon';

interface AppIconTileProps extends AppIconProps {
  /** The tile's fill, a literal class */
  tileClassName: string;
  /** The mark's fill, a literal class */
  markClassName: string;
  /** The mark's path */
  mark: string;
  /** Where the mark sits on the tile, and its scale */
  markTransform: string;
  /** Whether the tile has a hairline outline, for a white tile that would vanish on paper */
  outlined?: boolean;
}

/** A white tile's outline, as a share of the icon's side */
const OUTLINE_SHARE = 1 / 15;

/** What every app icon draws: its tile, then its mark on it. */
export const AppIconTile = ({
  left,
  top,
  size = APP_ICON_SIZE,
  tileClassName,
  markClassName,
  mark,
  markTransform,
  outlined = false,
}: AppIconTileProps) => (
  <>
    <rect
      className={outlined ? `${tileClassName} stroke-hairline` : tileClassName}
      strokeWidth={outlined ? size * OUTLINE_SHARE : undefined}
      x={left}
      y={top}
      width={size}
      height={size}
      rx={appIconRadius(size)}
    />
    <path className={markClassName} transform={markTransform} d={mark} />
  </>
);
