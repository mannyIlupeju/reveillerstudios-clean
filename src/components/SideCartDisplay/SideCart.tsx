'use client'

import React, {useState, useEffect} from 'react'
import { useRouter } from 'next/navigation';
import { IoCloseOutline } from "react-icons/io5";
import { FaMinus, FaPlus } from 'react-icons/fa';
import {motion, AnimatePresence, useReducedMotion} from "motion/react";
import Image from "next/image"
import Link from 'next/link'
import { useGlobalContext } from '../../Context/GlobalContext';
import { RootState } from "../../../store/store";
import {useSelector, useDispatch} from 'react-redux'
import { removeItem, setLoading, updateQuantity, setCartItems, setError, clearCart } from "../../../store/cartSlice";
import { removeCartItem, updateCartQty, refreshCart, handleCheckout} from "../../utils/cartFunctions/cartFunctions";
import useIsMobile from '../../../hooks/useIsMobile';
import { useCurrency } from '../../Context/context/CurrencyContext';
import { formatMoney } from '../../utils/formatMoney';
import { isDenim, MADE_TO_ORDER_NOTE } from '../../utils/isDenim';
import { sheetMotion, SHEET_POSITION } from '../MobileSheet/MobileSheet';
import ProdRecommendations from '../ProdRecommendations/ProdRecommendations';




export default function SideCart() { 
  const router = useRouter();
  const dispatch = useDispatch();
  const { setIsCartOpen, isCartOpen, recommendedItems} = useGlobalContext();
  // const [recommendedItems, setRecommendedItems] = useState<any[]>([]);
  const { currency } = useCurrency();
  const cartItems = useSelector((state: RootState) => state.cart.cart);
  const [cartId, setCartId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const isMobile = useIsMobile();
  const [removingItemId, setRemovingItemId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    async function fetchCartId() {
      const response = await fetch("/api/get-cart-id");
      const data = await response.json();
      setCartId(data.cartId);
    }
    fetchCartId();
  }, [cartItems]);

  console.log(cartId);


  if (!hydrated) return null;

  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);

  const handleCloseCart = () => setIsCartOpen(false);
  const handleGoToCart = () => router.push('/cart');

  const handleDecreaseQty = (item: any) => {
    if (item.quantity - 1 <= 0) {
      cartId && removeCartItem(item.id, cartId, dispatch);
      handleCloseCart();
    } else {
      updateCartQty(item.id, cartId, item.quantity - 1, dispatch);
    }
  };

  const handleIncreaseQty = (item: any) => {
    updateCartQty(item.id, cartId, item.quantity + 1, dispatch);
  };

  const handleRemoveItem = async (item: any) => {
    if (item.quantity < 1) {
      dispatch(clearCart());
    } else if (cartId) {
      try {
        setRemovingItemId(item.id);
        await removeCartItem(item.id, cartId, dispatch);
        await refreshCart(cartId, dispatch);
      } catch (error) {
        // Optionally handle error
        console.error("Error removing item from cart:", error);
      } finally {
        setRemovingItemId(null);
      }
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          key="sidecart"
          {...(isMobile || prefersReducedMotion
            ? sheetMotion(prefersReducedMotion)
            : {
                initial: { transform: 'translateX(100%)' },
                animate: { transform: 'translateX(0%)' },
                exit: { transform: 'translateX(100%)' },
                transition: { duration: 0.25, ease: [0.32, 0.72, 0, 1] as const },
              })}
          className={`
            flex flex-col glassBox overflow-x-hidden
            ${isMobile ? SHEET_POSITION : 'fixed z-30 shadow-lg top-0 right-0 xl:w-[35vw]  h-screen'}
            SideCart
          `}
        >
          <div className="flex m-5 border-black sticky top-0 z-1 cursor-pointer">
            <IoCloseOutline
              size={24}
              onClick={handleCloseCart}
              className="absolute right-0 top-0  mr-2 cursor-pointer"
            />
            <h1 className="mx-auto">Your Bag</h1>
          </div>

          <div className="flex-col flex-1 overflow-auto p-6 justify-center gap-8">
            <div className="flex flex-col gap-12">
            <AnimatePresence initial={false}>
            {cartItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-row overflow-hidden"
              >
                <div className="w-48 relative ">
                  <Image
                    src={item.image}
                    fill
                    priority
                    alt={item.title}
                    className="xl:object-contain xl:aspect-ratio[4/5] aspect-ratio[2/3] object-contain w-fit flex justify-end"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-sm">{item.title}</span>
                  <span className="text-sm"> Price: {formatMoney(Number(item.price * item.quantity), currency.code)}</span>
                  <span className="text-sm">Size: {item.size.value}</span>
                  {isDenim(item.merchandise?.product) && (
                    <span className="text-xs mt-1">{MADE_TO_ORDER_NOTE}</span>
                  )}
                  <div className="flex w-fit mt-2 gap-2">
                    <button
                      className="disabled:opacity-50 hover:bg-gray-100 p-2"
                      onClick={() => handleDecreaseQty(item)}
                    >
                      <FaMinus className="flex self-center" />
                    </button>
                    <span className="font-bold text-sm flex self-center">{item.quantity}</span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded"
                      onClick={() => handleIncreaseQty(item)}
                    >
                      <FaPlus className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemoveItem(item)}
                    className="flex items-center mt-2 py-2 w-32 text-zinc-800 rounded bg-transparent hover:bg-red-500 justify-center text-center transition-colors"
                    disabled={removingItemId === item.id}
                  >
                    {removingItemId === item.id ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
            </div>
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-6">
                <p>Your bag is empty.</p>
                <Link
                  href="/shop"
                  onClick={handleCloseCart}
                  className="flex items-center min-h-[44px] px-6 rounded-lg bg-zinc-800 text-white text-sm"
                >
                  Shop all
                </Link>
              </div>
            ) : (
            <div className="mt-8 flex flex-col gap-4">
              <div className="flex justify-between">
                <span className="text-lg">Sub Total:  </span>
                <span>{formatMoney(Number(cartTotal), currency.code)}</span>
              </div>
            </div>
            )}
          {cartItems.length > 0 && (
            <div className="mt-32">
              <h2 className="text-lg">You might want to check these out:</h2>
              <ProdRecommendations recommendations={recommendedItems} />
            </div>
          )}
          </div>

          {/* Pinned footer: Checkout stays visible however many items are in the bag */}
          {cartItems.length > 0 && (
            <>
            <p className="text-xl mx-auto mt-3 mb-3">Estimated Total: {formatMoney(Number(cartTotal), currency.code)} </p>
            <button
              type="button"
              className="mx-auto mb-5 shrink-0 checkout-button after:hidden"
              onClick={() => handleCheckout(cartId)}
            >
              Checkout
            </button>
          <button
            className="bg-zinc-800 w-full text-white p-4 mx-auto"
            onClick={handleGoToCart}
          >
            <h1>VIEW BAG</h1>
          </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}