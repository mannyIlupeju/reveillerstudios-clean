import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping & Returns',
  description: 'Shipping rates, delivery times and return policy for Reveiller Studios orders to Canada, the US and the UK.',
  alternates: { canonical: 'https://www.reveillerstudios.com/shipping' },
};

// Keep this wording the same as the shipping and refund policies in Shopify
// (Settings > Policies), which customers see at checkout.
export default function ShippingAndReturns() {
  return (
    <section className="max-w-4xl mx-auto my-10 px-4 py-10 text-neutral-800 ">
      <div className="shipping-policy mb-12">
        <h2 className="text-2xl font-bold mb-6">Shipping Policy</h2>

        <p className="mb-4">We ship to Canada, the United States and the United Kingdom.</p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Shipping rates</h3>
        <ul className="list-disc pl-6 mb-4">
          <li><strong>Canada:</strong> CA$10, free on orders of CA$200 and over</li>
          <li><strong>United States:</strong> US$25, or US$20 on orders of US$200 and over</li>
          <li><strong>United Kingdom:</strong> CA$22</li>
        </ul>

        <h3 className="text-lg font-semibold mt-6 mb-2">Delivery times</h3>
        <ul className="list-disc pl-6 mb-4">
          <li><strong>Standard items:</strong> 8 to 9 business days</li>
          <li><strong>Denim (made to order):</strong> about 2 weeks</li>
          <li><strong>Other cut and sew products:</strong> 2 to 4 weeks</li>
        </ul>

        <h3 className="text-lg font-semibold mt-6 mb-2">Duties and customs</h3>
        <p className="mb-4">
          Customers outside Canada are responsible for all duties, customs fees,
          import taxes and brokerage charges. You may be required to sign forms
          before delivery. If a package is seized by customs and returned
          unopened, you may request a refund on the merchandise only.
        </p>
        <p className="mb-4">
          Once your package arrives in the destination country, Reveiller Studios
          is no longer responsible for delays, mishandling, customs procedures or
          additional fees. Please contact your local postal or customs office for
          assistance.
        </p>
      </div>

      <div className="return-policy mb-8">
        <h2 className="text-2xl font-bold mb-6">Refund Policy</h2>

        <p className="mb-4">
          We accept returns on full-price items purchased online only. Returns
          must be initiated within 30 days of delivery.
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Not eligible for return</h3>
        <ul className="list-disc pl-6 mb-4">
          <li>Sale, promotional or discounted items</li>
          <li>Products made to a customer&apos;s personal measurements</li>
        </ul>

        <h3 className="text-lg font-semibold mt-6 mb-2">How to return an item</h3>
        <ol className="list-decimal pl-6 mb-4">
          <li>Email <a href="mailto:contact@reveillerstudios.com">contact@reveillerstudios.com</a> with your order number and reason for return.</li>
          <li>Once approved, ship the item back at your expense.</li>
          <li>After inspection, we&apos;ll refund the item cost, minus original shipping and any customs fees, within 5 to 7 business days.</li>
        </ol>

        <p className="mb-4">
          Original shipping charges and any import or customs fees are
          non-refundable. Refusal or return of international shipments does not
          entitle you to a refund of shipping or local fees.
        </p>
      </div>
    </section>
  );
}
