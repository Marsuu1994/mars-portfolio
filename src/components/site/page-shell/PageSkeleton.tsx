import type {ReactNode} from 'react';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import {PageChrome} from './PageChrome';
import {RoutedPageChrome} from './RoutedPageChrome';

interface PageSkeletonProps {
  /**
   * Whether the page is the home page. The root layout leaves it out, so the
   * page's address decides; a component test, which has no address, gives it.
   */
  isHome?: boolean;
  /** The page's own content, on the sheet */
  children: ReactNode;
}

/**
 * What every page is built on: the fireworks behind it, the header, and the
 * sheet its content sits on (design/specs/common/page-skeleton.md).
 */
export const PageSkeleton = ({isHome, children}: PageSkeletonProps) => {
  const sheet = <Sheet>{children}</Sheet>;
  // The header and, on the home page, the rail, around the sheet
  const renderChrome = () =>
    isHome === undefined ? (
      <RoutedPageChrome>{sheet}</RoutedPageChrome>
    ) : (
      <PageChrome isHome={isHome}>{sheet}</PageChrome>
    );

  return (
    <>
      <Fireworks />
      {renderChrome()}
    </>
  );
};
