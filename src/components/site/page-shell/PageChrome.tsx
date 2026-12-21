import type {ReactNode} from 'react';
import {SiteHeader} from '@/components/ui/page-frame/SiteHeader';
import {HOME_PATH, SECTIONS} from '@/content/sections';
import {HOME_LINK_LABEL} from './constants';
import {HomeChrome} from './HomeChrome';

interface PageChromeProps {
  /** Whether the page is the home page, which adds its section links and rail */
  isHome: boolean;
  /** The sheet, with the page's content on it */
  children: ReactNode;
}

/**
 * The header around a page's sheet. On the home page it links each section,
 * and the rail follows them; elsewhere it holds only the brand, leading home,
 * and the seal.
 */
export const PageChrome = ({isHome, children}: PageChromeProps) => {
  if (isHome) {
    return <HomeChrome sections={SECTIONS}>{children}</HomeChrome>;
  }
  return (
    <>
      <SiteHeader brandHref={HOME_PATH} brandLabel={HOME_LINK_LABEL} />
      {children}
    </>
  );
};
