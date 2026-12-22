'use client';
import { createContext, useContext, type ReactNode } from 'react';

// Whether the shop is open (SHOP_OPEN), read on the server and handed to client components.
const ShopStatusContext = createContext<boolean>(true);

export function ShopStatusProvider({ open, children }: { open: boolean; children: ReactNode }) {
  return <ShopStatusContext.Provider value={open}>{children}</ShopStatusContext.Provider>;
}

export const useShopOpen = () => useContext(ShopStatusContext);
