import type {ReactNode} from 'react';
import {Brand} from '@/components/ui/page-frame/Brand';
import {HeaderBar} from '@/components/ui/page-frame/HeaderBar';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';

interface SiteHeaderProps {
  /** Where the brand leads: About on the home page, the home page elsewhere */
  brandHref: string;
  brandLabel: string;
  /** The page's own link beside the brand, on the left, if it has one */
  besideBrand?: ReactNode;
  /** The page's own links before the seal, on the right, if it has any */
  children?: ReactNode;
}

/** The bar at the top of every page: the brand, the page's own links, and the seal. */
export const SiteHeader = ({
  brandHref,
  brandLabel,
  besideBrand,
  children,
}: SiteHeaderProps) => (
  <HeaderBar>
    {/* Pushed to the left: the brand, and what sits beside it */}
    <div className="mr-auto flex min-w-0 items-center">
      <Brand href={brandHref} label={brandLabel} />
      {besideBrand}
    </div>
    {children}
    <ThemeToggle />
  </HeaderBar>
);
