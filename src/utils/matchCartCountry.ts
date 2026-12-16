import client from '@/lib/shopify/shopify-client/shopify-client';
import type { CountryCode } from './storeCountries';

const cartCountryQuery = `
  query cartCountry($cartId: ID!) {
    cart(id: $cartId) { checkoutUrl buyerIdentity { countryCode } }
  }
`;

const setCartCountry = `
  mutation setCartCountry($cartId: ID!, $country: CountryCode!) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: { countryCode: $country }) {
      cart { checkoutUrl }
      userErrors { message }
    }
  }
`;

// Shopify prices a bag by the country saved on the bag itself, not the country
// in the request. This keeps the two the same, so the bag and checkout always
// show the currency the visitor sees on the rest of the site.
// Returns the checkout address, or undefined if the bag no longer exists.
export async function matchCartCountry(cartId: string, country: CountryCode): Promise<string | undefined> {
  const { data } = await client.request(cartCountryQuery, { variables: { cartId } });
  const cart = data?.cart;
  if (!cart || cart.buyerIdentity?.countryCode === country) return cart?.checkoutUrl;

  const updated = await client.request(setCartCountry, { variables: { cartId, country } });
  const updatedCart = updated.data?.cartBuyerIdentityUpdate?.cart;
  if (!updatedCart) {
    // Never block a sale because the country couldn't be changed
    console.error('Could not change the bag country:', updated.errors ?? updated.data);
  }
  return updatedCart?.checkoutUrl ?? cart.checkoutUrl;
}
