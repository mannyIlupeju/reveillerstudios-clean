// Single source of truth for which country's prices a visitor sees:
//   1. the country they picked in the footer (cookie)
//   2. their network location (Vercel's IP lookup)
//   3. US dollars, when we don't know or don't ship there
//
// This must only be imported from Server Components or Route Handlers
// (it uses next/headers, which is unavailable on the client).
import { cookies, headers } from 'next/headers';
import { COUNTRY_COOKIE, STORE_COUNTRIES, type CountryCode } from '../storeCountries';

const toStoreCountry = (value?: string | null) =>
  STORE_COUNTRIES.find(({ code }) => code === value)?.code;

async function knownCountry(): Promise<CountryCode | undefined> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return (
    toStoreCountry(cookieStore.get(COUNTRY_COOKIE)?.value) ??
    toStoreCountry(headerStore.get('x-vercel-ip-country'))
  );
}

export async function detectCountry(): Promise<CountryCode> {
  return (await knownCountry()) ?? 'US';
}

type Priced = { id: string; priceRange: { minVariantPrice: { amount: string; currencyCode: string } } };

// Fetches products in the visitor's currency. When we're falling back to US
// dollars, the store's own Canadian price is added so both can be shown.
export async function fetchForVisitor<T extends Priced>(
  fetchProducts: (country: CountryCode) => Promise<T[]>
): Promise<T[]> {
  const country = await knownCountry();
  if (country) return fetchProducts(country);

  const [products, canadian] = await Promise.all([
    fetchProducts('US'),
    fetchProducts('CA').catch(() => [] as T[]),
  ]);
  const canadianPrices = new Map(canadian.map((p) => [p.id, p.priceRange.minVariantPrice]));
  return products.map((p) => ({
    ...p,
    priceRange: { ...p.priceRange, canadianPrice: canadianPrices.get(p.id) },
  }));
}
