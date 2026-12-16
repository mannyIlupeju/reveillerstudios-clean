// detectCountry.ts
//
// Single source of truth for resolving a visitor's storefront country
// (used for Shopify @inContext pricing/currency). Respects a manual
// override -- the `user-country` cookie CountrySwitchModal sets when a
// visitor switches stores by hand -- over the Vercel IP-geolocation
// header, falling back to 'US' when neither is present.
//
// This must only be imported from Server Components or Route Handlers
// (it uses next/headers, which is unavailable on the client).
import { cookies, headers } from 'next/headers';

// The countries the store ships to, each with its own Shopify market and
// currency (CAD, USD, GBP). Anyone else sees US prices.
const STORE_COUNTRIES = ['CA', 'US', 'GB'] as const;

export type CountryCode = (typeof STORE_COUNTRIES)[number];

const toStoreCountry = (value?: string | null) =>
  STORE_COUNTRIES.find((country) => country === value);

export async function detectCountry(): Promise<CountryCode> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return (
    toStoreCountry(cookieStore.get('user-country')?.value) ??
    toStoreCountry(headerStore.get('x-vercel-ip-country')) ??
    'US'
  );
}
