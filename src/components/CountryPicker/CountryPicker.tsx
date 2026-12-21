'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import Cookies from 'js-cookie';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCountry } from '../../Context/context/CountryContext';
import { refreshCart } from '../../utils/cartFunctions/cartFunctions';
import { COUNTRY_COOKIE, STORE_COUNTRIES } from '../../utils/storeCountries';
import { sheetLinkClass } from '../MobileSheet/MobileSheet';

// Saves the visitor's choice and reprices the page and bag in place.
function useCurrencyChoice() {
  const country = useCountry();
  const router = useRouter();
  const dispatch = useDispatch();
  const [picked, setPicked] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const choose = (code: string) => {
    setPicked(code);
    Cookies.set(COUNTRY_COOKIE, code, { expires: 365, sameSite: 'lax' });
    const cartId = Cookies.get('cartId');
    if (cartId) refreshCart(cartId, dispatch);
    startTransition(() => router.refresh());
  };

  return { selected: picked ?? country, choose };
}

function Tick({ show }: { show: boolean }) {
  return <span aria-hidden="true" className={`w-4 ${show ? '' : 'invisible'}`}>✓</span>;
}

// Desktop: a "Currency" nav item that opens a small menu underneath it.
export default function CurrencyMenu() {
  const { selected, choose } = useCurrencyChoice();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative flex items-center">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="text-sm text-white cursor-pointer"
      >
        Currency
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-4px) scale(0.97)' }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px) scale(1)' }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 top-full mt-3 w-64 rounded-md bg-black/90 p-1 text-sm text-white shadow-lg"
          >
            {STORE_COUNTRIES.map(({ code, label, name }) => (
              <li key={code}>
                <button
                  type="button"
                  aria-pressed={selected === code}
                  onClick={() => {
                    choose(code);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded px-3 min-h-[44px] text-left hover:bg-white/10"
                >
                  <Tick show={selected === code} />
                  {name} ({label})
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// Phones: the same choices, listed under "Currency" in the logo menu sheet.
export function CurrencyOptions({ onPicked }: { onPicked?: () => void }) {
  const { selected, choose } = useCurrencyChoice();

  return (
    <div role="group" aria-labelledby="currency-heading">
      <p id="currency-heading" className="px-3 pt-3 pb-1 text-[11px] uppercase tracking-wider text-zinc-500">
        Currency
      </p>
      {STORE_COUNTRIES.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          aria-pressed={selected === code}
          onClick={() => {
            choose(code);
            onPicked?.();
          }}
          className={`${sheetLinkClass} w-full gap-2 text-left`}
        >
          <Tick show={selected === code} />
          {name} ({label})
        </button>
      ))}
    </div>
  );
}
