import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProviderLocation, LONDON_CITIES, LONDON_POSTCODES } from './providerLocation.js';

test('builds a professional provider location summary', () => {
  const location = buildProviderLocation('Manchester', 'M1 1AA', '24 Baker Street');
  assert.equal(location, 'Manchester • M1 1AA • 24 Baker Street');
});

test('exposes London city and postcode options', () => {
  assert.ok(LONDON_CITIES.includes('Manchester'));
  assert.ok(LONDON_POSTCODES.some((option) => option.value === 'M1 1AA'));
});
