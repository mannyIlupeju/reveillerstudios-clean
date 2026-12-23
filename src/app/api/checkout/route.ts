import { NextResponse } from 'next/server';
import { detectCountry } from '@/utils/detectCountry/detectCountry';
import { matchCartCountry } from '@/utils/matchCartCountry';
import { isShopOpen } from '@/utils/shopStatus/shopStatus';

export async function POST(req: Request) {
  // A bag saved before the shop closed can't be taken to checkout
  if (!isShopOpen()) {
    return NextResponse.json({ error: 'The shop is closed' }, { status: 403 });
  }

  const { cartId } = await req.json();

  try {
    const checkoutUrl = await matchCartCountry(cartId, await detectCountry());
    return NextResponse.json({ data: { cart: checkoutUrl ? { checkoutUrl } : null } });
  } catch (error) {
    console.error('Error checking out:', error);
    return NextResponse.json({ error: 'Failed to checkout' }, { status: 500 });
  }
}
