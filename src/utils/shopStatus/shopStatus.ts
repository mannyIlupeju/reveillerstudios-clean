// Single source of truth for whether the shop is open and what it sells.
// Outside the window below the shop is closed, and every shop-facing page shows
// the "join the waitlist" state instead of hitting Shopify.
//
// These environment variables (Vercel project settings) override it:
//
//   SHOP_OPEN=true    open with no end date
//   SHOP_OPENS_AT     open the shop between two times and close it again on its
//   SHOP_CLOSES_AT    own, e.g. 2027-01-15T12:00:00-06:00
//   SHOP_PRODUCTS     comma-separated product handles; only these are shown
//                     while the shop is open
//
// Server only: these variables aren't available in client components.
const SHOP_WINDOW = {
  opensAt: '2027-01-03T12:00:00-06:00', // 1 PM in Toronto
  closesAt: '2027-01-13T00:00:00-06:00', // the end of Tuesday, January 12 in Winnipeg
  products: 'carkrash-beanie,together-a-girl-is-a-bazooka-beanie,belief-system-beanie',
};

export function isShopOpen(now: Date = new Date()): boolean {
  if (process.env.SHOP_OPEN === 'true') return true;

  // A missing or mistyped date is NaN, which fails both checks and stays closed.
  const opensAt = Date.parse(process.env.SHOP_OPENS_AT ?? SHOP_WINDOW.opensAt);
  const closesAt = Date.parse(process.env.SHOP_CLOSES_AT ?? SHOP_WINDOW.closesAt);
  return now.getTime() >= opensAt && now.getTime() < closesAt;
}

const limitedHandles = () =>
  (process.env.SHOP_PRODUCTS ?? SHOP_WINDOW.products).split(',').map((handle) => handle.trim()).filter(Boolean);

// Whether the shop is only selling a chosen few products.
export const isShopLimited = () => limitedHandles().length > 0;

export const isInShop = (handle: string) => !isShopLimited() || limitedHandles().includes(handle);
