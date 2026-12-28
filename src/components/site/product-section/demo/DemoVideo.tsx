'use client';

import {DESKTOP_QUERY} from '@/components/ui/screens';
import {useMediaQuery} from '@/components/ui/useMediaQuery';
import {DemoVersion, type DemoVideoFiles} from '@/content/productSection';
import {DemoPlayer} from './DemoPlayer';

interface DemoVideoProps {
  videos: Record<DemoVersion, DemoVideoFiles>;
}

const versionFor = (desktop: boolean) =>
  desktop ? DemoVersion.Desktop : DemoVersion.Mobile;

/**
 * The demo video, as wide as the section's content: the desktop version on
 * desktop, the mobile version on a phone (spec DEMO-1). Its frame takes the
 * version's shape and shows the version's poster before any script runs; the
 * video itself comes in once the browser knows which version to play.
 */
export const DemoVideo = ({videos}: DemoVideoProps) => {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const {
    [DemoVersion.Desktop]: {poster: desktopPoster},
    [DemoVersion.Mobile]: {poster: mobilePoster},
  } = videos;

  /**
   * The video, once the browser knows which version to play: on the server
   * and while the page hydrates, the poster alone shows. A new version starts
   * over from its poster (spec DEMO-10).
   */
  const renderPlayer = () => {
    if (desktop === undefined) return null;
    const version = versionFor(desktop);
    return <DemoPlayer key={version} files={videos[version]} />;
  };

  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] max-sheet:aspect-[4/5]">
      <picture>
        <source media={DESKTOP_QUERY} srcSet={desktopPoster} />
        <img
          src={mobilePoster}
          alt=""
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      {renderPlayer()}
    </div>
  );
};
