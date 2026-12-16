'use client';
import type { CountryCode } from '@/utils/detectCountry/detectCountry';
import { useEffect, useState } from 'react';
import { useGlobalContext } from '@/Context/GlobalContext';

type Props = {
  detectedCountry: CountryCode;
};

const CountrySwitchModal = ({ detectedCountry }: Props) => {
  const { activeModal, setActiveModal } = useGlobalContext();
  // Whether this modal WANTS to be shown, independent of whether it's
  // actually allowed to render right now.
  const [wantsToShow, setWantsToShow] = useState(false);
  const [savedCountry, setSavedCountry] = useState<CountryCode | null>(null);

  useEffect(() => {
    const match = document.cookie.match(/user-country=(CA|US|GB)/);
    const stored = (match?.[1] as CountryCode | undefined) ?? null;
    setSavedCountry(stored);

    // Show modal if detected country and stored country do not match
    if (detectedCountry && stored && detectedCountry !== stored) {
      setWantsToShow(true);
    } else {
      setWantsToShow(false);
    }
  }, [detectedCountry]);

  // Newsletter takes priority: only actually render once nothing else is
  // holding the shared modal slot (or we already hold it ourselves).
  const showModal = wantsToShow && activeModal !== 'newsletter';

  useEffect(() => {
    if (showModal) {
      setActiveModal('country');
    } else {
      setActiveModal((prev) => (prev === 'country' ? null : prev));
    }
  }, [showModal, setActiveModal]);

  const switchCountry = () => {
    document.cookie = `user-country=${detectedCountry}; path=/; max-age=31536000`;
    location.reload();
  };

  const dismiss = () => setWantsToShow(false);

  return (
    showModal ? (
      <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl text-center w-[90vw] max-w-sm md:max-w-md shadow-lg">
          <h2 className="text-lg font-semibold mb-2">Switch Store?</h2>
          <p className="mb-4">
            {`You're browsing from ${detectedCountry}. Would you like to switch to the ${detectedCountry} store?`}
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={switchCountry}
              className="bg-black text-white px-4 py-2 rounded"
            >
              Yes, switch
            </button>
            <button
              onClick={dismiss}
              className="border border-gray-300 px-4 py-2 rounded"
            >
              No, stay here
            </button>
          </div>
        </div>
      </div>
    ) : null
  );
};

export default CountrySwitchModal;