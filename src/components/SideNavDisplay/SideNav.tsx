import React, {useState, useEffect} from 'react'
import Link from 'next/link'
import Image from 'next/image';
import { useGlobalContext } from '@/Context/GlobalContext'
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import NavLogo from '../Navigation/NavLogo/NavLogo';
import * as motion from "motion/react-client"
import { usePathname } from 'next/navigation';   
import SideCart from '../../components/SideCartDisplay/SideCart'



const SideNav = () => {

  const [cartQuantity, setCartQuantity]= useState<string | number>(0)
 

  const pathname = usePathname();

  // Hover colours only where there's a real pointer: on touch they stick after a tap
  const linkClass = (path: string) =>
    `rounded-md transition-colors duration-200 ${
      pathname === path
        ? 'bg-orange-400 text-white font-normal p-1.5 min-[390px]:p-2'
        : 'text-gray-600 [@media(hover:hover)]:hover:bg-orange-200 font-normal p-1.5 min-[390px]:p-2'
    }`;
  



  const cartState = useSelector((state: RootState) => state.cart)
  const cartQty = Number(cartState.totalQuantity)

  const {isMenuOpen, setOpenMenu, isCartOpen, setIsCartOpen, isShopHovered, setIsShopHovered, isCurrencyOpen, setIsCurrencyOpen, activeModal} = useGlobalContext()
  
  useEffect(() => {
    setCartQuantity(cartQty)
  }, [cartQty]);

  // Opens one sheet and closes the others; tapping an open one closes it.
  const toggleSheet = (sheet: 'menu' | 'shop' | 'currency' | 'cart' | null) => {
    setOpenMenu(sheet === 'menu' && !isMenuOpen);
    setIsShopHovered(sheet === 'shop' && !isShopHovered);
    setIsCartOpen(sheet === 'cart' && !isCartOpen);
    setIsCurrencyOpen(sheet === 'currency' && !isCurrencyOpen);
  };


  return (
        <div className={`xl:hidden fixed bottom-2 left-1/2 -translate-x-1/2 w-[95%] max-w-md py-3 px-3 shadow-md rounded-t-md SideNav text-xs font-normal z-50 bg-white ${activeModal ? "pointer-events-none" : ""}`}>
                <div className=" mx-auto flex justify-center gap-1 min-[390px]:gap-3 uppercase items-center font-normal">
                    <button
                      type="button"
                      aria-label="More pages"
                      aria-expanded={isMenuOpen}
                      className="cursor-pointer shrink-0"
                      onClick={() => toggleSheet('menu')}
                    >
                      <Image src="/images/rvrspinninglogo-unscreen2.gif" alt="rvr spinning logo" width={30} height={30} unoptimized/>
                    </button>
                    <Link href='/' className={linkClass('/')} onClick={() => toggleSheet(null)}>Home</Link>
                    <button
                    type="button"
                    aria-expanded={isShopHovered}
                    className={isShopHovered ? 'bg-zinc-400 text-white font-normal p-1.5 min-[390px]:p-2 rounded-md transition-colors duration-200' : linkClass('/shop')}
                    onClick={() => toggleSheet('shop')}
                    >
                     Shop
                    </button>
                    <Link href='/about' className={linkClass('/about')} onClick={() => toggleSheet(null)}>About</Link>
                   
                    <button
                    type="button"
                    aria-expanded={isCurrencyOpen}
                    className={isCurrencyOpen ? 'bg-zinc-400 text-white font-normal p-1.5 min-[390px]:p-2 rounded-md transition-colors duration-200' : 'text-gray-600 font-normal p-1.5 min-[390px]:p-2 rounded-md uppercase'}
                    onClick={() => toggleSheet('currency')}
                    >
                     Currency
                    </button>

                    {/* <Link href='/journal' className={linkClass('/journal')}>Journal</Link> */}

                    <div className="flex items-center" >
                        <div className={`flex gap-1 ${isCartOpen ? 'bg-zinc-400 text-white font-normal p-1.5 min-[390px]:p-2' : 'text-gray-600 orange-hover font-normal p-1.5 min-[390px]:p-2'} rounded-md transition-colors duration-200`} onClick={() => toggleSheet('cart')}>
                            <h1>Cart</h1> 
                            <span>({cartQuantity})</span>
                        </div>
                    </div>
                </div>
        </div>
     
   
  )
}

export default SideNav