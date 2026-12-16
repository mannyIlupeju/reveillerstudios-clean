'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Gap between the screen edge and the sheet, so it sits just above the bottom nav. */
const NAV_OFFSET = 85;
const EASE = [0.32, 0.72, 0, 1] as const;

/** Placement shared by every sheet. Centred with margins because the animation owns `transform`. */
export const SHEET_POSITION =
  'fixed z-30 bottom-[85px] inset-x-0 mx-auto w-[95%] max-w-md max-h-[60vh] max-h-[60dvh] shadow-lg';

/** One entrance for the Shop menu, logo menu and bag: slide up from behind the bottom nav. */
export function sheetMotion(prefersReducedMotion: boolean | null) {
  const hidden = prefersReducedMotion
    ? { opacity: 0 }
    : { transform: `translateY(calc(100% + ${NAV_OFFSET}px))` };
  const visible = prefersReducedMotion
    ? { opacity: 1 }
    : { transform: 'translateY(calc(0% + 0px))' };

  return {
    initial: hidden,
    animate: visible,
    exit: { ...hidden, transition: { duration: 0.2, ease: EASE } },
    transition: { duration: 0.25, ease: EASE },
  };
}

export function SheetBackdrop({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-30 bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
    />
  );
}

export default function MobileSheet({ label, children }: { label: string; children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.nav
      {...sheetMotion(prefersReducedMotion)}
      aria-label={label}
      className={`${SHEET_POSITION} glassBox overflow-y-auto overscroll-contain flex flex-col p-2`}
    >
      {children}
    </motion.nav>
  );
}

export const sheetLinkClass =
  'flex items-center min-h-[44px] px-3 rounded-lg text-sm uppercase text-zinc-800 active:bg-orange-200';
