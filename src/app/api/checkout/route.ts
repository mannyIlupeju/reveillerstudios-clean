import { NextResponse } from 'next/server';
import { detectCountry } from '@/utils/detectCountry/detectCountry';
import { matchCartCountry } from '@/utils/matchCartCountry';

export async function POST(req: Request) {
  const { cartId } = await req.json();

  try {
    const checkoutUrl = await matchCartCountry(cartId, await detectCountry());
    return NextResponse.json({ data: { cart: checkoutUrl ? { checkoutUrl } : null } });
  } catch (error) {
    console.error('Error checking out:', error);
    return NextResponse.json({ error: 'Failed to checkout' }, { status: 500 });
  }
}
