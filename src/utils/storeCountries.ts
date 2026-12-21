// The countries the store ships to. Each has its own Shopify market and currency.
export const STORE_COUNTRIES = [
  { code: 'CA', label: 'Canada (CA$)' },
  { code: 'US', label: 'United States (US$)' },
  { code: 'GB', label: 'United Kingdom (£)' },
] as const;

export type CountryCode = (typeof STORE_COUNTRIES)[number]['code'];

// Holds the country a visitor picked in the footer.
export const COUNTRY_COOKIE = 'user-country';
