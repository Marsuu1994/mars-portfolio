import {type AppIconProps, appIconScale} from './appIcon';
import {AppIconTile} from './AppIconTile';

/** The Mars Workbench app's mark: a bold M, drawn from a full-size icon's top left corner */
const WORKBENCH_MARK =
  'M11.6 29.2L11.6 10.8L16.3 10.8L20 20.5L23.7 10.8L28.4 10.8L28.4 29.2L24.1 29.2L24.1 17.9L21.7 24L18.3 24L15.9 17.9L15.9 29.2Z';

/** The Mars Workbench app's icon, as on its home screen: a dark tile with a violet M. */
export const WorkbenchIcon = (props: AppIconProps) => {
  const {left, top, size} = props;
  return (
    <AppIconTile
      {...props}
      tileClassName="fill-workbench-tile"
      markClassName="fill-workbench-mark"
      mark={WORKBENCH_MARK}
      markTransform={`translate(${left} ${top}) scale(${appIconScale(size)})`}
    />
  );
};
