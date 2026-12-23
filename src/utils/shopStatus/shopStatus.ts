// Single source of truth for whether the shop is open and what it sells.
// Everything is set in the environment (Vercel project settings), so no page
// code changes are needed to open, close or change a drop:
//
//   SHOP_OPEN=true    open with no end date
//   SHOP_OPENS_AT     together, open the shop between two times and close it
//   SHOP_CLOSES_AT    again on its own, e.g. 2027-01-15T12:00:00-06:00
//   SHOP_PRODUCTS     optional comma-separated product handles; only these are
//                     shown while the shop is open
//
// With none of them set the shop is closed, and every shop-facing page shows
// the "join the waitlist" state instead of hitting Shopify.
//
// Server only: these variables aren't available in client components.
export function isShopOpen(now: Date = new Date()): boolean {
  if (process.env.SHOP_OPEN === 'true') return true;

  // A missing or mistyped date is NaN, which fails both checks and stays closed.
  const opensAt = Date.parse(process.env.SHOP_OPENS_AT ?? '');
  const closesAt = Date.parse(process.env.SHOP_CLOSES_AT ?? '');
  return now.getTime() >= opensAt && now.getTime() < closesAt;
}

const limitedHandles = () =>
  (process.env.SHOP_PRODUCTS ?? '').split(',').map((handle) => handle.trim()).filter(Boolean);

// Whether the shop is only selling a chosen few products.
export const isShopLimited = () => limitedHandles().length > 0;

export const isInShop = (handle: string) => !isShopLimited() || limitedHandles().includes(handle);
