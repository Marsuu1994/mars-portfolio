import type {ReactNode} from 'react';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import {HOME_PATH} from '@/content/details';
import {SECTIONS} from '@/content/sections';
import {HOME_LINK_LABEL} from './constants';
import {HomeChrome} from './HomeChrome';
import {SiteHeader} from './SiteHeader';

interface PageSkeletonProps {
  /** Whether the page is the home page, which adds its section links and rail */
  isHome: boolean;
  /** The page's own content, on the sheet */
  children: ReactNode;
}

/**
 * What every page is built on: the fireworks behind it, the header, and the
 * sheet its content sits on. On the home page the header also links each
 * section, and the rail follows them; elsewhere the brand leads home.
 */
export const PageSkeleton = ({isHome, children}: PageSkeletonProps) => (
  <>
    <Fireworks />
    {isHome ? (
      <HomeChrome sections={SECTIONS} />
    ) : (
      <SiteHeader brandHref={HOME_PATH} brandLabel={HOME_LINK_LABEL} />
    )}
    <Sheet>{children}</Sheet>
  </>
);
