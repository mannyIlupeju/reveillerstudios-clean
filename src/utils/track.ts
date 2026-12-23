import posthog from 'posthog-js';

type SignupForm = 'waitlist' | 'popup' | 'footer';

type BagItem = { title: string; price: number; quantity: number; currencyCode: string };

function capture(event: string, properties: Record<string, unknown>, leavingPage = false) {
  // PostHog isn't started when its key is missing, e.g. in local development.
  if (!posthog.__loaded) return;
  posthog.capture(event, properties, leavingPage ? { send_instantly: true, transport: 'sendBeacon' } : undefined);
}

// Names, emails and phone numbers stay out of these events.
export const trackSignup = (form: SignupForm) => capture('signup_completed', { form });

export const trackAddToBag = (item: BagItem & { size: string }) =>
  capture('added_to_bag', {
    product: item.title,
    size: item.size,
    quantity: item.quantity,
    price: item.price,
    currency: item.currencyCode,
  });

// Payment happens on Shopify's checkout, so this is the last step the site sees.
// Completed purchases are counted from Shopify orders.
export const trackCheckoutStarted = (items: BagItem[]) =>
  capture(
    'checkout_started',
    {
      products: items.map((item) => item.title),
      quantity: items.reduce((total, item) => total + item.quantity, 0),
      value: Number(items.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)),
      currency: items[0]?.currencyCode,
    },
    true
  );
