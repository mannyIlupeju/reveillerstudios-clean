// Always pass the currencyCode Shopify returned alongside the amount, so the
// label can never disagree with the price. Dollars are written as CA$ / US$
// (en-CA is the locale that spells out "US$"); pounds come out as £.
export function formatMoney(amount: number, code?: string) {
  const locale = code === 'USD' ? 'en-CA' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code || 'CAD' }).format(amount);
}

type Money = { amount: string | number; currencyCode: string };

// "US$127.00", or "US$127.00 (CA$180.00)" when the visitor's country is unknown.
export function formatPrice({ minVariantPrice, canadianPrice }: { minVariantPrice: Money; canadianPrice?: Money }) {
  const price = formatMoney(Number(minVariantPrice.amount), minVariantPrice.currencyCode);
  return canadianPrice
    ? `${price} (${formatMoney(Number(canadianPrice.amount), canadianPrice.currencyCode)})`
    : price;
}
