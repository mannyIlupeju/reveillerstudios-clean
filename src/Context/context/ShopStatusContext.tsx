'use client';
import { createContext, useContext, type ReactNode } from 'react';

// Whether there are collections to browse: the shop is open and not limited to a
// few products. Read on the server and handed to client components.
const ShopStatusContext = createContext<boolean>(true);

export function ShopStatusProvider({ hasCollections, children }: { hasCollections: boolean; children: ReactNode }) {
  return <ShopStatusContext.Provider value={hasCollections}>{children}</ShopStatusContext.Provider>;
}

export const useHasCollections = () => useContext(ShopStatusContext);
