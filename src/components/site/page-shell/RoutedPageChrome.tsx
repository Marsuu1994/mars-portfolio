'use client';

import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {HOME_PATH} from '@/content/sections';
import {PageChrome} from './PageChrome';

interface RoutedPageChromeProps {
  children: ReactNode;
}

/** The header the page's address calls for, around its sheet. */
export const RoutedPageChrome = ({children}: RoutedPageChromeProps) => (
  <PageChrome isHome={usePathname() === HOME_PATH}>{children}</PageChrome>
);
