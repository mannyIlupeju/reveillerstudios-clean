// app/shop/page.tsx

import React from 'react';
import Head from 'next/head';
import type { Metadata } from 'next';
import { fetchProducts } from '../../utils/fetchProducts/fetchProducts';
import { fetchCategories } from '../../utils/fetchCategories/fetchCategories';
import ProductGrid from './ProductGrid';
import ProductCategories from './productCategories';
import Waitlist from '@/components/Waitlist/Waitlist';
import { isInShop, isShopLimited, isShopOpen } from '@/utils/shopStatus/shopStatus';
import { fetchForVisitor } from '@/utils/detectCountry/detectCountry';

// 1️⃣ Force per-request SSR
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Shop",
  description: "Explore and shop the latest products from Reveiller Studios.",
  alternates: { canonical: "/shop" }, // resolves against metadataBase
  robots: { index: true, follow: true },
  openGraph: {
    title: "Shop",
    description: "Explore our latest drops and best-sellers.",
    url: "/shop",
  },
  twitter: {
    title: "Shop",
    description: "Explore our latest drops and best-sellers.",
  },
};




const Page = async () => {
  if (!isShopOpen()) {
    return <Waitlist />
  }

  
  // 2️⃣ Fetch products priced for the visitor's country
  const products = (
    await fetchForVisitor(async (country) =>
      (await fetchProducts(country))
        .map((edge: any) => edge.node)
        .filter((product: any) => isInShop(product.handle))
    )
  ).map((node: any) => ({ node }));
  const showCollections = !isShopLimited();
  const collections = showCollections ? await fetchCategories() : [];


    const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p: any, idx: number) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://www.reveillerstudios.com/product/${encodeURIComponent(p.handle)}`,
      name: p.title,
    })),
  };

  // Optional: Breadcrumbs
  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.reveillerstudios.com/" },
      { "@type": "ListItem", position: 2, name: "Shop", item: "https://www.reveillerstudios.com/shop" },
    ],
  };

  return (
    <>
    <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD string is safe
        dangerouslySetInnerHTML={{ __html: JSON.stringify([itemListJsonLd, breadcrumbsJsonLd]) }}
      />
      <main className="flex xl:flex-row flex-col gap-8 px-4">
        <h1 className="sr-only">Shop</h1>
        {showCollections && (
          <aside className="block xl:w-48">
            <ProductCategories collections={collections} />
          </aside>
        )}

        <section className="flex justify-center flex-1 p-8">
          <ProductGrid items={products} isProductGrid={false} />
        </section>
      </main>
    </>
  );
};

export default Page;