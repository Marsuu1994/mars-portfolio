// Spec: design/specs/details-page.md
import {afterEach, describe, expect, it} from 'vitest';
import {renderHomePage} from '../../../../test/component/homePage';
import {RETURN_KEY, SPOT_KEY} from './constants';
import {askToReturnToSpot, rememberSpot} from './spotLeft';

describe('the spot left, on the home page', () => {
  afterEach(() => sessionStorage.clear());

  it('details-page:R3 the browser’s Back bringing the home page back from its cache forgets the spot, as a visit does', async () => {
    rememberSpot(sessionStorage, 1200);
    askToReturnToSpot(sessionStorage);
    await renderHomePage();
    // A page shown again as it was left, not read again
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', {persisted: true}),
    );
    expect(sessionStorage.getItem(SPOT_KEY)).toBeNull();
    expect(sessionStorage.getItem(RETURN_KEY)).toBeNull();
  });

  it('a page read afresh leaves the spot to the page’s own script', async () => {
    rememberSpot(sessionStorage, 1200);
    await renderHomePage();
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', {persisted: false}),
    );
    expect(sessionStorage.getItem(SPOT_KEY)).toBe('1200');
  });
});
