import {RETURN_KEY, SPOT_KEY} from './constants';
import {takeSpotToReturnTo} from './spotLeft';

/**
 * The script itself: it takes the spot from the tab's storage and jumps
 * there with no smooth scroll. A browser that refuses the storage opens the
 * page as usual.
 */
const OPEN_AT_SPOT_LEFT = `(() => {
  try {
    const top = (${takeSpotToReturnTo.toString()})(window.sessionStorage, ${JSON.stringify(SPOT_KEY)}, ${JSON.stringify(RETURN_KEY)});
    if (top !== null) window.scrollTo({top, behavior: 'instant'});
  } catch {}
})();`;

/**
 * On the home page, after everything it shows: when a way back brought the
 * reader here, the browser runs this as it reads the page, before it first
 * paints, so the page opens at the spot left instead of showing its top
 * while React starts. Any visit forgets the spot, as takeSpotToReturnTo says.
 */
export const OpenAtSpotLeft = () => (
  <script dangerouslySetInnerHTML={{__html: OPEN_AT_SPOT_LEFT}} />
);
