import type {ReactNode} from 'react';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';

interface PageSkeletonProps {
  /** The page's header, and whatever else it puts around its sheet */
  renderChrome: (sheet: ReactNode) => ReactNode;
  /** The page's own content, on the sheet */
  children: ReactNode;
}

/**
 * What a page is built on: the fireworks behind it, the header, and the sheet
 * its content sits on (design/specs/common/page-skeleton.md).
 */
export const PageSkeleton = ({renderChrome, children}: PageSkeletonProps) => (
  <>
    <Fireworks />
    {renderChrome(<Sheet>{children}</Sheet>)}
  </>
);
