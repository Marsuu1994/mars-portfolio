import type {ReactNode} from 'react';
import {Brand} from '@/components/ui/page-frame/Brand';
import {HeaderBar} from '@/components/ui/page-frame/HeaderBar';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';

interface SiteHeaderProps {
  /** Where the brand leads: About on the home page, the home page elsewhere */
  brandHref: string;
  brandLabel: string;
  /** The page's own links between the brand and the seal, if it has any */
  children?: ReactNode;
}

/** The bar at the top of every page: the brand, the page's own links, and the seal. */
export const SiteHeader = ({
  brandHref,
  brandLabel,
  children,
}: SiteHeaderProps) => (
  <HeaderBar>
    <Brand href={brandHref} label={brandLabel} />
    {children}
    <ThemeToggle />
  </HeaderBar>
);
