'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import Cookies from 'js-cookie';
import { useCountry } from '../../Context/context/CountryContext';
import { refreshCart } from '../../utils/cartFunctions/cartFunctions';
import { COUNTRY_COOKIE, STORE_COUNTRIES } from '../../utils/storeCountries';

export default function CountryPicker() {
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
    <label className="flex flex-col gap-2 w-fit">
      Country and currency
      <select
        value={picked ?? country}
        onChange={(e) => changeCountry(e.target.value)}
        aria-busy={isPending}
        className="min-h-11 rounded-md border border-zinc-500 bg-transparent px-3 text-base text-zinc-100"
      >
        {STORE_COUNTRIES.map(({ code, label }) => (
          <option key={code} value={code} className="text-black">
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
