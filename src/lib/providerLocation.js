export const LONDON_CITIES = [
  'Sheffield',
  'Leicester',
  'Manchester',
  'Rotherham',
  'Birmingham',
  'Leeds',
  'Liverpool',
  'Bradford',
  'Derby',
];

export const LONDON_POSTCODES = [
  { value: 'M1 1AA', label: 'M1 1AA' },
  { value: 'M2 2BB', label: 'M2 2BB' },
  { value: 'S1 1AA', label: 'S1 1AA' },
  { value: 'LE1 1AA', label: 'LE1 1AA' },
  { value: 'B1 1AA', label: 'B1 1AA' },
  { value: 'LS1 1AA', label: 'LS1 1AA' },
  { value: 'L1 1AA', label: 'L1 1AA' },
  { value: 'BD1 1AA', label: 'BD1 1AA' },
  { value: 'DE1 1AA', label: 'DE1 1AA' },
];

export function buildProviderLocation(city, postcode, preciseLocation) {
  const parts = [city, postcode, preciseLocation].filter(Boolean);
  return parts.join(' • ');
}
