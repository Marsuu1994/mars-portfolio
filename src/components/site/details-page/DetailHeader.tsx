import {SiteHeader} from '@/components/ui/page-frame/SiteHeader';
import {HOME_LINK_LABEL, HOME_PATH} from '../page-shell/constants';
import {BackLink} from './BackLink';

interface DetailHeaderProps {
  /** The case's section on the home page, where the way back leads */
  sectionHref: string;
  /** The section's name, after the way back's arrow */
  backLabel: string;
}

/**
 * A detail page's header: the brand, leading home, then a thin upright line
 * and the way back, and the seal.
 */
export const DetailHeader = ({sectionHref, backLabel}: DetailHeaderProps) => (
  <SiteHeader
    brandHref={HOME_PATH}
    brandLabel={HOME_LINK_LABEL}
    besideBrand={
      <>
        <span
          aria-hidden="true"
          className="mr-1 ml-1.5 h-4 w-px shrink-0 bg-hairline"
        />
        <BackLink sectionHref={sectionHref} className="text-[14px]">
          {backLabel}
        </BackLink>
      </>
    }
  />
);
