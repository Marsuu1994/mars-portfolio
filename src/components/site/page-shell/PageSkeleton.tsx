import type {ReactNode} from 'react';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import type {Section} from '@/content/sections';
import {HomeChrome} from './HomeChrome';

interface PageSkeletonProps {
  /** The page's sections, which its header links and its rail follow */
  sections: readonly Section[];
  /** The page's own content, on the sheet */
  children: ReactNode;
}

/**
 * What a page is built on: the fireworks behind it, the header, and the sheet
 * its content sits on (design/specs/common/page-skeleton.md).
 */
export const PageSkeleton = ({sections, children}: PageSkeletonProps) => (
  <>
    <Fireworks />
    <HomeChrome sections={sections}>
      <Sheet>{children}</Sheet>
    </HomeChrome>
  </>
);
