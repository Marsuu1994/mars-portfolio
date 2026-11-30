import {AbsoluteFill} from 'remotion';
import {Backdrop} from './Backdrop';
import {Laptop} from './devices/Laptop';
import {Phone} from './devices/Phone';
import {LaptopScreen} from './screens/LaptopScreen';
import {PhoneScreen} from './screens/PhoneScreen';

/** The three versions the site embeds: which devices each shows. */
export enum Layout {
  Wide = 'wide',
  DesktopOnly = 'desktopOnly',
  MobileOnly = 'mobileOnly',
}

/** Each device's width in a version, in pixels; null leaves it out. */
const DEVICE_WIDTHS: Record<
  Layout,
  {laptop: number | null; phone: number | null}
> = {
  [Layout.Wide]: {laptop: 1240, phone: 300},
  [Layout.DesktopOnly]: {laptop: 1500, phone: null},
  [Layout.MobileOnly]: {laptop: null, phone: 760},
};
const DEVICE_GAP = 72;

// A type, not an interface: Remotion's <Composition> needs props that fit Record<string, unknown>.
type DemoProps = {
  layout: Layout;
};

/**
 * The whole demo in one version: the backdrop, then the laptop and the phone
 * side by side (or one of them), both driven by the same timeline.
 */
export const Demo = ({layout}: DemoProps) => {
  const {laptop, phone} = DEVICE_WIDTHS[layout];
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: DEVICE_GAP,
        }}
      >
        {laptop === null ? null : (
          <Laptop width={laptop}>
            <LaptopScreen />
          </Laptop>
        )}
        {phone === null ? null : (
          <Phone width={phone}>
            <PhoneScreen />
          </Phone>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
