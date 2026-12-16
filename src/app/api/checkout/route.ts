import { NextResponse } from 'next/server';
import client from '@/lib/shopify/shopify-client/shopify-client';
import { detectCountry } from '@/utils/detectCountry/detectCountry';

// A bag keeps the country it was created with. Setting it again here means
// checkout opens in the same currency the visitor has just been shown, even if
// they changed country after adding their first item.
const setCartCountry = `
  mutation setCartCountry($cartId: ID!, $country: CountryCode!) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: { countryCode: $country }) {
      cart { checkoutUrl }
    }
  }
`;

const checkoutUrlQuery = `
  query checkoutURL($cartId: ID!) {
    cart(id: $cartId) { checkoutUrl }
  }
`;

export async function POST(req: Request) {
  const { cartId } = await req.json();

  try {
    const country = await detectCountry();
    const updated = await client.request(setCartCountry, { variables: { cartId, country } });
    let cart = updated.data?.cartBuyerIdentityUpdate?.cart;

    // Never block a sale because the country couldn't be updated
    if (!cart) {
      console.error('Could not set cart country:', updated.errors);
      const current = await client.request(checkoutUrlQuery, { variables: { cartId } });
      cart = current.data?.cart;
    }

    return NextResponse.json({ data: { cart: cart ?? null } });
  } catch (error) {
    console.error('Error checking out:', error);
    return NextResponse.json({ error: 'Failed to checkout' }, { status: 500 });
  }
}
