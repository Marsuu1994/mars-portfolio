import type {ReactNode} from 'react';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import {SECTIONS} from '@/content/sections';
import {HomeChrome} from './HomeChrome';

interface PageSkeletonProps {
  /** The page's own content, on the sheet */
  children: ReactNode;
}

/**
 * What a page is built on: the fireworks behind it, the header, and the sheet
 * its content sits on (design/specs/common/page-skeleton.md).
 */
export const PageSkeleton = ({children}: PageSkeletonProps) => (
  <>
    <Fireworks />
    <HomeChrome sections={SECTIONS}>
      <Sheet>{children}</Sheet>
    </HomeChrome>
  </>
);
