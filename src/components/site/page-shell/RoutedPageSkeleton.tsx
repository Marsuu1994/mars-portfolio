'use client';

import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {HOME_PATH} from '@/content/details';
import {PageSkeleton} from './PageSkeleton';

interface RoutedPageSkeletonProps {
  children: ReactNode;
}

/** The page skeleton around whichever page the address opens. */
export const RoutedPageSkeleton = ({children}: RoutedPageSkeletonProps) => (
  <PageSkeleton isHome={usePathname() === HOME_PATH}>{children}</PageSkeleton>
);
