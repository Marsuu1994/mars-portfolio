import {classNames} from '@/components/ui/classNames';
import {Screen, ZOOM_LINES_HEIGHT, ZOOM_LINES_VIEW_WIDTH} from './constants';

/** Each screen's zoom lines show on that screen only, since the boxes' widths differ */
const SHOWN_ON: Record<Screen, string> = {
  [Screen.Desktop]: 'block max-phone:hidden',
  [Screen.Phone]: 'hidden max-phone:block',
};

interface ZoomLinesProps {
  /** The screen these lines are drawn for */
  screen: Screen;
  /** The upper box's width on that screen, in percent of the section's content */
  upperWidthPercent: number;
  /** The lower, wider box's width on that screen, in percent of the section's content */
  lowerWidthPercent: number;
}

/**
 * Between two boxes: two thin red dashed lines from the upper box's bottom
 * corners out to the wider box's top corners below, as if a camera pulled
 * back. Both boxes are centred, so each line starts half the box's spare
 * width in from the edge. Drawn, not pressed: they never move and lead
 * nowhere.
 */
export const ZoomLines = ({
  screen,
  upperWidthPercent,
  lowerWidthPercent,
}: ZoomLinesProps) => {
  const upperInset = (ZOOM_LINES_VIEW_WIDTH - upperWidthPercent) / 2;
  const lowerInset = (ZOOM_LINES_VIEW_WIDTH - lowerWidthPercent) / 2;
  return (
    <svg
      viewBox={`0 0 ${ZOOM_LINES_VIEW_WIDTH} ${ZOOM_LINES_HEIGHT}`}
      // Stretched to the content's width, so the corners land on the boxes'
      preserveAspectRatio="none"
      aria-hidden="true"
      className={classNames(
        // On its own screen only, the full width of the content and 44px tall
        SHOWN_ON[screen],
        'h-11 w-full overflow-visible',
        // 1px red lines, 3px dashes and 3px gaps with round caps, unstretched
        'fill-none stroke-accent stroke-1 [stroke-dasharray:3_3] [stroke-linecap:round] [&_line]:[vector-effect:non-scaling-stroke]',
      )}
    >
      <line x1={upperInset} y1={0} x2={lowerInset} y2={ZOOM_LINES_HEIGHT} />
      <line
        x1={ZOOM_LINES_VIEW_WIDTH - upperInset}
        y1={0}
        x2={ZOOM_LINES_VIEW_WIDTH - lowerInset}
        y2={ZOOM_LINES_HEIGHT}
      />
    </svg>
  );
};
