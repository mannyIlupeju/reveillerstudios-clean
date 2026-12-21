import React, { useState, useEffect } from 'react';
import SmsConsent from '@/components/SmsConsent/SmsConsent';
import Link from 'next/link';
import ConfirmationMessage from '../ResponseMessages/confirmationMessage';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useGlobalContext } from '../../Context/GlobalContext';
import useIsMobile from '../../../hooks/useIsMobile';

const POPUP_DELAY_MS = 5_000;
const SEEN_KEY = 'hasSeenNewsletterPopup';

type NewsletterProps = {
  /** If true, always open when mounted (ignore sessionStorage) */
  forceShowOnMount?: boolean;
  /** Called when the modal + confirmation are both closed */
  onClose?: () => void;
};

export default function Newsletter({ forceShowOnMount = false, onClose }: NewsletterProps) {
  const { activeModal, setActiveModal, isCartOpen, isMenuOpen, isShopHovered, isCurrencyOpen } = useGlobalContext();
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();
  const [delayPassed, setDelayPassed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    phone: "",
    smsConsent: false,
    requestUpdate: false,
    termsAgreed: false,
  });

  // Decide when to open the modal
  useEffect(() => {
    if (forceShowOnMount) {
      // Always show when this prop is true
      setShowModal(true);
      return;
    }

    // Once per visit, after a delay so visitors see the page first.
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const timer = setTimeout(() => setDelayPassed(true), POPUP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [forceShowOnMount]);

  // Open once the delay has passed, but never on top of the bag, a menu or another modal.
  useEffect(() => {
    if (!delayPassed || isCartOpen || isMenuOpen || isShopHovered || isCurrencyOpen || activeModal) return;
    sessionStorage.setItem(SEEN_KEY, "true");
    setDelayPassed(false);
    setShowModal(true);
  }, [delayPassed, isCartOpen, isMenuOpen, isShopHovered, isCurrencyOpen, activeModal]);

  // Scroll lock
  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showModal]);

  // When everything is closed, tell parent
  useEffect(() => {
    if (!showModal && !showConfirmation && onClose) {
      onClose();
    }
  }, [showModal, showConfirmation, onClose]);

  // Claim the shared "one modal at a time" slot for as long as either the
  // signup form or its confirmation is on screen, then release it.
  useEffect(() => {
    if (showModal || showConfirmation) {
      setActiveModal('newsletter');
    } else {
      setActiveModal((prev) => (prev === 'newsletter' ? null : prev));
    }
  }, [showModal, showConfirmation, setActiveModal]);

  // Helper to close modal (for X button, etc.)
  function closeModal() {
    setShowModal(false);
    setShowConfirmation(false);
  }

  async function submitRegistration(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (userData.smsConsent && !userData.phone.trim()) {
      setErrorMsg("Please enter a phone number to opt into SMS, or uncheck the SMS box.");
      return;
    }
    setStatus("loading");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/registerSubscriber", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      const data = await res.json();
      if (!res.ok) {
        // Keep the form open so nothing typed is lost
        setErrorMsg(data?.error || "Registration failed");
        setStatus("error");
      } else {
        setStatus("success");
        setShowConfirmation(true);
        setShowModal(false);
      }
    } catch (error) {
      setErrorMsg("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  function handleCloseConfirmation() {
    setShowConfirmation(false);
    // onClose will be called by the useEffect above when both are false
  }

  return (
    <>
      <AnimatePresence>
        {status === "success" && showConfirmation && (
          <ConfirmationMessage
            key={status}
            status={status}
            onClose={handleCloseConfirmation}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
      {showModal && !showConfirmation && (
        <motion.div
          key="newsletter"
          className="fixed inset-0 z-[70] flex items-end md:items-center justify-center md:p-4 text-zinc-900"
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
          />
          {/* Phones: sheet that slides up from the bottom. Desktop: centred modal. */}
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-labelledby="newsletter-heading"
            onSubmit={submitRegistration}
            variants={{
              hidden: prefersReducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { transform: 'translateY(100%)' }
                  : { opacity: 0, transform: 'scale(0.96)' },
              visible: prefersReducedMotion
                ? { opacity: 1 }
                : isMobile
                  ? { transform: 'translateY(0%)' }
                  : { opacity: 1, transform: 'scale(1)' },
            }}
            transition={{ duration: isMobile ? 0.3 : 0.2, ease: [0.32, 0.72, 0, 1] }}
            className="relative w-full md:max-w-md subscriptionBox !rounded-b-none md:!rounded-b-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pb-5 flex flex-col md:gap-5 gap-3 max-h-[85dvh] overflow-y-auto"
          >
            <div className="flex justify-end button">
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="-m-2 p-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="size-6 md:w-10 md:h-10"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div>
              <h1 id="newsletter-heading" className="md:text-2xl text-xl font-semiBold items-center newsletter-heading">
                Join the Community
              </h1>
              <p className="text-sm mt-2">
                Sign up for updates on exclusive Drops and New Releases
              </p>
            </div>
            <div className="flex flex-col md:gap-4 gap-2">
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={userData.fullName}
                onChange={(e) =>
                  setUserData({ ...userData, fullName: e.target.value })
                }
                required
                placeholder="Full Name"
                className="p-2 border border-zinc-400 text-zinc-800 rounded-md text-base md:text-xs"
              />
              <input
                type="email"
                id="email"
                name="email"
                value={userData.email}
                onChange={(e) =>
                  setUserData({ ...userData, email: e.target.value })
                }
                required
                placeholder="Email Address"
                className="p-2 border text-base md:text-xs border-zinc-400 rounded-md  text-zinc-800"
              />
              <input
                type="tel"
                id="phone"
                name="phone"
                value={userData.phone}
                onChange={(e) =>
                  setUserData({ ...userData, phone: e.target.value })
                }
                placeholder="Phone Number (optional)"
                className="p-2 border text-base md:text-xs border-zinc-400 rounded-md  text-zinc-800"
              />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex justify-start gap-2">
                <input
                  type="checkbox"
                  id="requestUpdate"
                  onChange={(e) =>
                    setUserData({
                      ...userData,
                      requestUpdate: e.target.checked,
                    })
                  }
                  checked={userData.requestUpdate}
                  name="requestUpdate"
                  value="requestUpdate"
                  className="md:text-sm text-sm"
                />
                <label htmlFor="requestUpdate" className="text-xs">
                  Keep me updated with the latest news and best offers
                </label>
              </div>
              <div className="flex justify-start gap-2 md:text-sm text-sm">
                <input
                  type="checkbox"
                  id="termsAgreed"
                  name="termsAgreed"
                  onChange={(e) =>
                    setUserData({
                      ...userData,
                      termsAgreed: e.target.checked,
                    })
                  }
                  checked={userData.termsAgreed}
                  required
                  value="termsAgreed"
                />
                <label htmlFor="termsAgreed" className="text-xs">
                  I agree to the{' '}
                  <Link href="/privacy" target="_blank" className="underline">
                    Privacy Policy
                  </Link>{' '}
                  and Cookie Policy
                </label>
              </div>
              <SmsConsent
                id="smsConsent"
                checked={userData.smsConsent}
                onChange={(checked) => setUserData({ ...userData, smsConsent: checked })}
                className="text-[10px] text-zinc-900"
              />
            </div>
            {errorMsg && (
              <p role="alert" className="text-sm font-semibold">{errorMsg}</p>
            )}
            <button
              className="md:text-sm signUp-button text-xs"
              type="submit"
              disabled={status === "loading"}
            >
              {status === "loading" ? "Submitting…" : "Subscribe"}
            </button>
          </motion.form>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}
