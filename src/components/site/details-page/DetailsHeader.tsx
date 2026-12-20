import {Brand} from '@/components/ui/page-frame/Brand';
import {HeaderBar} from '@/components/ui/page-frame/HeaderBar';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';
import {HOME_PATH} from '@/content/details';
import {DETAILS_BRAND_LABEL} from './constants';

/** A detail page's bar at the top, as on the home page: the brand and the seal. */
export const DetailsHeader = () => (
  <HeaderBar>
    <Brand href={HOME_PATH} label={DETAILS_BRAND_LABEL} />
    <ThemeToggle />
  </HeaderBar>
);
