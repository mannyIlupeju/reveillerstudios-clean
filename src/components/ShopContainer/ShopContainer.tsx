'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useGlobalContext } from '../../Context/GlobalContext';
import { fetchCategories } from '@/utils/fetchCategories/fetchCategories';
import MobileSheet, { sheetLinkClass } from '../MobileSheet/MobileSheet';

type Category = {
  id: string;
  title: string;
  handle: string;
};

const ALL_PRODUCTS: Category[] = [{ id: 'all', title: 'All', handle: 'all' }];

// Kept between openings so the menu has its links the moment it slides up.
let loadedCategories: Category[] | null = null;
let pendingCategories: Promise<Category[]> | null = null;

export function preloadCategories(): Promise<Category[]> {
  if (loadedCategories) return Promise.resolve(loadedCategories);
  pendingCategories ??= fetchCategories().then((categories: Category[]) => {
    if (categories.length) loadedCategories = categories;
    pendingCategories = null;
    return categories;
  });
  return pendingCategories;
}

export default function ShopContainer() {
  const { setIsShopHovered } = useGlobalContext();
  const [categories, setCategories] = useState<Category[] | null>(loadedCategories);

  useEffect(() => {
    if (categories) return;
    let cancelled = false;
    preloadCategories().then((loaded) => {
      // If Shopify didn't answer, still offer a way into the shop.
      if (!cancelled) setCategories(loaded.length ? loaded : ALL_PRODUCTS);
    });
    return () => {
      cancelled = true;
    };
  }, [categories]);

  return (
    <MobileSheet label="Shop categories">
      {categories
        ? categories.map(({ id, title, handle }) => (
            <Link
              key={id}
              href={`/shop/collections/${handle}`}
              className={sheetLinkClass}
              onClick={() => setIsShopHovered(false)}
            >
              {title}
            </Link>
          ))
        : // Same height as the real links, so nothing jumps when they arrive.
          Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center min-h-[44px] px-3" aria-hidden="true">
              <span className="h-3 w-28 rounded bg-zinc-300" />
            </div>
          ))}
    </MobileSheet>
  );
}
