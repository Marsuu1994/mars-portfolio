// Spec: design/specs/details-page.md
// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {RETURN_KEY, SPOT_KEY} from './constants';
import {askToReturnToSpot, rememberSpot, takeSpotToReturnTo} from './spotLeft';
import {memoryStorage} from '../../../../test/memoryStorage';

describe('the spot left', () => {
  it('details-page:A1 home:R5 the home page opens at the spot left only when a way back asked for it, and once', () => {
    const storage = memoryStorage();
    // No spot: the way back goes to the section instead
    expect(askToReturnToSpot(storage)).toBe(false);
    expect(storage.getItem(RETURN_KEY)).toBeNull();

    rememberSpot(storage, 1234.6);
    expect(storage.getItem(SPOT_KEY)).toBe('1235');
    expect(askToReturnToSpot(storage)).toBe(true);
    expect(takeSpotToReturnTo(storage, SPOT_KEY, RETURN_KEY)).toBe(1235);
    // Used up: the next visit opens as usual
    expect(takeSpotToReturnTo(storage, SPOT_KEY, RETURN_KEY)).toBeNull();
    expect(askToReturnToSpot(storage)).toBe(false);
  });

  it('home:R5 a visit to the home page no way back asked for opens as usual, and forgets the spot', () => {
    const storage = memoryStorage();
    rememberSpot(storage, 500);
    expect(takeSpotToReturnTo(storage, SPOT_KEY, RETURN_KEY)).toBeNull();
    expect(storage.getItem(SPOT_KEY)).toBeNull();
    expect(askToReturnToSpot(storage)).toBe(false);
  });

  it('home:R4 a newer spot replaces the older one', () => {
    const storage = memoryStorage();
    rememberSpot(storage, 300);
    rememberSpot(storage, 900);
    expect(askToReturnToSpot(storage)).toBe(true);
    expect(takeSpotToReturnTo(storage, SPOT_KEY, RETURN_KEY)).toBe(900);
  });
});
