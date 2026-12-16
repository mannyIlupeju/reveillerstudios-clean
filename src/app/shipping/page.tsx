import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping & Returns',
  description: 'Shipping rates, delivery times and return policy for Reveiller Studios orders to Canada, the US and the UK.',
  alternates: { canonical: 'https://www.reveillerstudios.com/shipping' },
};

export default function ShippingAndReturns() {
  return (
    <section className="max-w-4xl mx-auto my-10 px-4 py-10 text-neutral-800 ">
      <div className="shipping-policy mb-12">
        <h2 className="text-2xl font-bold mb-6">Shipping &amp; Return Policy</h2>

        <p className="mb-4">
          We ship to <strong>Canada, the United States and the United Kingdom</strong>.
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Shipping Rates</h3>
        <div className="overflow-x-auto mb-4">
          <table className="w-full max-w-xl">
            <thead>
              <tr>
                <th scope="col">Destination</th>
                <th scope="col">Standard</th>
                <th scope="col">Orders $200 and over</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Canada</td><td>CA$10</td><td>Free</td></tr>
              <tr><td>United States</td><td>US$25</td><td>US$20</td></tr>
              <tr><td>United Kingdom</td><td>CA$22</td><td>CA$22</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mb-4">The $200 amount is in Canadian dollars for Canada and US dollars for the United States.</p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Delivery Times</h3>
        <ul className="list-disc pl-6 mb-4">
          <li><strong>Standard items within Canada:</strong> 8–9 business days</li>
          <li><strong>Denim (made to order):</strong> about 2 weeks</li>
          <li><strong>Other Cut &amp; Sew Products:</strong> 2–4 weeks</li>
        </ul>

        <h3 className="text-lg font-semibold mt-6 mb-2">International Shipping</h3>
        <p className="mb-2">
          Carriers include DHL Worldwide, FedEx International, UPS International
          and Royal Mail (UK).
        </p>
        <p className="mb-4">
          Applicable duties and import taxes are calculated at checkout. Once your
          package arrives in the destination country, Reveiller Studios is no
          longer responsible for delays, mishandling, customs procedures, or
          additional fees. Please contact your local postal or customs office for
          assistance.
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Customs &amp; Import Fees</h3>
        <p className="mb-4">
          The recipient is responsible for all customs fees, taxes, and brokerage
          charges. You may be required to sign forms before delivery. If a package
          is seized by customs and returned unopened, you may request a refund on
          the merchandise only.
        </p>
      </div>

      <div className="return-policy mb-8">
        <h2 className="text-2xl font-bold mb-6">Return Policy</h2>

        <p className="mb-4">We accept returns on full‑price items purchased online only. Returns must be initiated within 30 days of delivery.</p>

        <h3 className="text-lg font-semibold mt-6 mb-2">Policy Exclusions</h3>
        <ul className="list-disc pl-6 mb-4">
          <li>Sale, promotional, or discounted items</li>
          <li>Products made to a customer’s personal measurements</li>
        </ul>

        <h3 className="text-lg font-semibold mt-6 mb-2">Return Process</h3>
        <ol className="list-decimal pl-6 mb-4">
          <li>
            <strong>Request Authorization:</strong> Email <a href="mailto:reveillerstudios@outlook.com">reveillerstudios@outlook.com</a> with your order number and reason for return.
          </li>
          <li>
            <strong>Ship Back:</strong> Once approved, ship the item back at your expense.
          </li>
          <li>
            <strong>Inspection &amp; Refund:</strong> After inspection, we’ll refund the item cost (minus original shipping and any customs fees) within 5–7 business days.
          </li>
        </ol>

        <p className="mb-4">
          Original shipping charges and any import/customs fees are non‑refundable.
          Refusal or return of international shipments does not entitle you to
          a refund of shipping or local fees.
        </p>
      </div>
    </section>
  );
}
