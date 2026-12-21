'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { CountryCode } from '../../utils/storeCountries';

const CountryContext = createContext<CountryCode>('US');

export function CountryProvider({ country, children }: { country: CountryCode; children: ReactNode }) {
  return <CountryContext.Provider value={country}>{children}</CountryContext.Provider>;
}

export const useCountry = () => useContext(CountryContext);
