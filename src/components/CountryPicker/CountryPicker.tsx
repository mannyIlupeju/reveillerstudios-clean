'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import Cookies from 'js-cookie';
import { useCountry } from '../../Context/context/CountryContext';
import { refreshCart } from '../../utils/cartFunctions/cartFunctions';
import { COUNTRY_COOKIE, STORE_COUNTRIES } from '../../utils/storeCountries';

// Sits in the nav bars. Use className for colour and size.
export default function CountryPicker({ className = '' }: { className?: string }) {
  const country = useCountry();
  const router = useRouter();
  const dispatch = useDispatch();
  const [picked, setPicked] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const changeCountry = (code: string) => {
    setPicked(code);
    Cookies.set(COUNTRY_COOKIE, code, { expires: 365, sameSite: 'lax' });

    // Reprice the bag and the page in place, without a full reload
    const cartId = Cookies.get('cartId');
    if (cartId) refreshCart(cartId, dispatch);
    startTransition(() => router.refresh());
  };

  return (
    <label className="flex items-center">
      <span className="sr-only">Country and currency</span>
      <select
        value={picked ?? country}
        onChange={(e) => changeCountry(e.target.value)}
        aria-busy={isPending}
        className={`country-picker ${className}`}
      >
        {STORE_COUNTRIES.map(({ code, label, name }) => (
          <option key={code} value={code} title={name}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
