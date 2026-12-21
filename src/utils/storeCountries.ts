// The countries the store ships to. Each has its own Shopify market and currency.
export const STORE_COUNTRIES = [
  { code: 'CA', label: 'CAD $', name: 'Canada' },
  { code: 'US', label: 'USD $', name: 'United States' },
  { code: 'GB', label: 'GBP £', name: 'United Kingdom' },
] as const;

export type CountryCode = (typeof STORE_COUNTRIES)[number]['code'];

// Holds the country a visitor picked in the footer.
export const COUNTRY_COOKIE = 'user-country';
