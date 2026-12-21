'use client';

import { useState, useEffect } from 'react';
import { setCookie, hasCookie } from 'cookies-next'; // Install via `npm install cookies-next`
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useGlobalContext } from '@/Context/GlobalContext';

export default function CookieConsentModal() {
  const [showModal, setShowModal] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { isCartOpen, isMenuOpen, isShopHovered, isCurrencyOpen, activeModal } = useGlobalContext();
  const isCartPage = usePathname() === '/cart';

  useEffect(() => {
    // Check for the presence of the consent cookie
    if (!hasCookie('cookie-consent')) {
      setShowModal(true);
    }
  }, []);

  const acceptCookies = () => {
    setCookie('cookie-consent', 'true', {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
    });
    setShowModal(false);
  };

  return (
    <AnimatePresence>
      {/* Hidden on the cart page and while the bag, a menu or the signup popup is open, so it never covers them. */}
      {showModal && !isCartOpen && !isMenuOpen && !isShopHovered && !isCurrencyOpen && !isCartPage && !activeModal && (
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-[84px] xl:bottom-4 left-4 right-4 md:left-8 md:right-8 xl:left-auto xl:right-4 xl:max-w-md px-3 py-2 md:p-4 bg-white shadow-md border border-gray-200 rounded-xl z-40 flex items-center justify-between gap-3 md:gap-4 text-[11px] leading-tight md:text-sm md:leading-normal font-satoshi"
        >
          <p>
            <span className="hidden md:inline">We use cookies to improve your experience. </span>
            <span className="md:hidden">We use cookies. </span>
            By using our site, you agree to our cookie policy.
          </p>
          <button
            onClick={acceptCookies}
            className="shrink-0 bg-black text-white py-2 px-4 rounded hover:bg-gray-800 transition"
          >
            Accept
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
