'use client';

import React, { useEffect, useState } from 'react';
import SideNav from '../SideNavDisplay/SideNav';
import SideCart from '../SideCartDisplay/SideCart';
import BranddetailContainer from '../BrandDetailContainer/BranddetailContainer';
import ShopContainer, { preloadCategories } from '../ShopContainer/ShopContainer';
import { CurrencySheet } from '../CountryPicker/CountryPicker';
import { SheetBackdrop } from '../MobileSheet/MobileSheet';
import { useGlobalContext } from '../../Context/GlobalContext';
import { usePathname } from 'next/navigation';
import { AnimatePresence } from 'motion/react';

type Props = {
  children: React.ReactNode;
};

export default function LayoutWithCartClient({ children }: Props) {
  const { isCartOpen, setIsCartOpen, isMenuOpen, isShopHovered, setIsShopHovered, isCurrencyOpen, setIsCurrencyOpen, setOpenMenu } = useGlobalContext();
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);

  const isCartPage = pathname === '/cart';
  const isPasswordRoute = pathname === '/password';

  // Below 1280px the bottom nav is showing (it is xl:hidden), so its menus must work there
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1280);
    };

    // Check on mount
    checkMobile();

    // Add resize listener
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch the Shop menu's links early so they're ready when it opens
  useEffect(() => {
    if (isMobile) preloadCategories();
  }, [isMobile]);

  // Only one sheet shows at a time
  const showCart = isCartOpen && !isCartPage;
  const showMenu = isMobile && isMenuOpen && !showCart;
  const showShop = isMobile && isShopHovered && !showCart && !showMenu;
  const showCurrency = isMobile && isCurrencyOpen && !showCart && !showMenu && !showShop;
  const sheetOpen = showCart || showMenu || showShop || showCurrency;

  // Stop the page scrolling behind an open sheet
  useEffect(() => {
    if (sheetOpen) {
      document.body.style.overflowY = 'hidden';
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.style.overflowY = 'auto';
      document.body.classList.remove('overflow-hidden');
    }

    return () => {
      document.body.style.overflowY = 'auto';
      document.body.classList.remove('overflow-hidden');
    };
  }, [sheetOpen]);

  const closeSheets = () => {
    setIsCartOpen(false);
    setOpenMenu(false);
    setIsShopHovered(false);
    setIsCurrencyOpen(false);
  };

  // Close whatever is open when moving to another page
  useEffect(() => {
    setIsCartOpen(false);
    setOpenMenu(false);
    setIsShopHovered(false);
    setIsCurrencyOpen(false);
  }, [pathname, setIsCartOpen, setOpenMenu, setIsShopHovered, setIsCurrencyOpen]);

  // Password route: minimal layout
  if (isPasswordRoute) {
    return <main className="flex flex-col">{children}</main>;
  }

  return (
    <>
      <AnimatePresence>
        {sheetOpen && <SheetBackdrop key="backdrop" onClick={closeSheets} />}
      </AnimatePresence>

      <main className="flex flex-col">{children}</main>

      <SideNav />
      <AnimatePresence>
        {showMenu && <BranddetailContainer key="menu" />}
        {showShop && <ShopContainer key="shop" />}
        {showCurrency && <CurrencySheet key="currency" />}
      </AnimatePresence>
      {!isCartPage && <SideCart />}
    </>
  );
}
