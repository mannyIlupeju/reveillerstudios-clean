'use client'

import React, {useState, useEffect} from 'react'
import DOMPurify from 'isomorphic-dompurify';
import { useSelector, useDispatch} from 'react-redux'
import Accordion from '../../components/Accordion/Accordion';
import { getAccordionData  } from '../../utils/AccordionDataObj/accordion';
import { FaMinus, FaPlus } from 'react-icons/fa';
import Cookies from 'js-cookie'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useGlobalContext } from '../../Context/GlobalContext';
import { setLoading, setError } from '../../../store/cartSlice';
import type { RootState } from '../../../store/store';
import { CartItem } from '../../../store/cartSlice';
import { refreshCart } from '../../utils/cartFunctions/cartFunctions';
import { formatPrice } from '../../utils/formatMoney';
import { trackAddToBag } from '../../utils/track';
import { isDenim, MADE_TO_ORDER_NOTE } from '../../utils/isDenim';



  type Attribute = {
    key: string,
    value:string
  }


  type LineItemTypes = {
    merchandiseId: string,
    quantity: number,
    attributes: { key: string, value: string }[]
  };
  
  type ShopifyCartID = {
    shopifyCartId: string
  };

  type ShopifyCartResponse = {
  cart: {
    id: string
  }
}


  type SelectedOption = {
    name: string;
    value: string;
  };

  type SizeInfo = {
    availableForSale: boolean;
    id: string;
    priceV2: {
      amount: string;
      currencyCode: string;
    };
    quantityAvailable: number;
    title: string;
    selectedOptions: SelectedOption[]; // This ensures selectedOptions is always an array
  };



export default function ProdDetailsConfiguration({id, title, priceRange, variants, descriptionHtml, collections, images}:any) {
  const [isButtonSelected, setSelectButton] = useState<string | null>(null)
  const [activeAccordionId, setActiveAccordionId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<{[key: string]: number}>({});
  const [isItemAddedToCart, setIsItemAddedToCart] = useState<'default'| 'loading' | 'added'>('default')
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  // const [isLoading, setIsLoading] = useState<string>('Add to Cart')
  const dispatch = useDispatch()
  const cartState = useSelector((state: RootState) => state.cart)

  const prefersReducedMotion = useReducedMotion();

  const {quantityAvailable, setQuantityAvailable, sizeInfo, setSizeInfo, cartId, setCartId, setIsCartOpen}= useGlobalContext()

  // Default sizeDetails to a safe object if not present
  const sizeDetails = (sizeInfo.selectedOptions && sizeInfo.selectedOptions[1])
    ? sizeInfo.selectedOptions[1]
    : { name: 'Size', value: '' };

  const collectionItemSearch = collections.edges.map((item:any) => item.node.title)
  const collectionItems = collectionItemSearch.filter((item:any) => item !== "All")

  const collectionItem = collectionItems[0]



  const productVariants = variants.edges.map((item:any)=>{
    return item.node
  })

  // productQuery doesn't fetch availableForSale, so stock count is the only signal here.
  const isSoldOut = (variant: SizeInfo) => variant.quantityAvailable === 0;
  const allSoldOut = productVariants.every(isSoldOut);

  const canAddToCart =
    Boolean(isButtonSelected) &&
    quantityAvailable !== null &&
    quantityAvailable !== 0 &&
    Boolean(sizeDetails.value);

  const productPrice = priceRange.minVariantPrice.amount
  const productCurrency = priceRange.minVariantPrice.currencyCode

  const productImages = images.edges.map((item:any) => item.node.originalSrc)
  const productImage = productImages[0]


  function selectSize(e:React.MouseEvent, id:string){
    e.preventDefault();
    console.log("select size")

    const sizeExist = productVariants.find((item:any) => item.id === id);


    if(sizeExist){
      setSelectButton(id)
      setQuantityAvailable(sizeExist.quantityAvailable)
      setSizeInfo(sizeExist)
      setIsItemAddedToCart('default')
    }
    
  }

  const increaseAmt = (variantId: string, quantityAvailable: number|null) => {
    if(quantityAvailable === null) return;

    setQuantity(prev => {
      const currentQty = prev[variantId] || 1;
      if (quantityAvailable > currentQty) {
        return {...prev, [variantId]: currentQty + 1};
      }
      return prev;
    });
}
  
  const decreaseAmt = (variantId: string) => {
    setQuantity(prev => {
      const currentQty = prev[variantId] || 1;
      if (currentQty > 1) {
        return {...prev, [variantId]: currentQty - 1};
      }
      return prev;
    });
  }

  useEffect(() => {
    setSelectButton(null);
    setQuantityAvailable(null);
    setSizeInfo({
      availableForSale: false,
      id: "",
      priceV2: { amount: "", currencyCode: "" },
      quantityAvailable: 0,
      title: "",
      selectedOptions: [],
    });
    setIsItemAddedToCart('default'); // or false, depending on your state
    setQuantity({});

    // Nothing to choose between on a one-size product, so preselect it.
    if (productVariants.length === 1 && !isSoldOut(productVariants[0])) {
      const onlyVariant = productVariants[0];
      setSelectButton(onlyVariant.id);
      setQuantityAvailable(onlyVariant.quantityAvailable);
      setSizeInfo(onlyVariant);
    }
  }, [id, setQuantityAvailable, setSizeInfo]);


  
  async function AddToCart({title, productImage, quantities, productPrice, variants}:any){
    if (isItemAddedToCart === 'loading') return; // Prevent double add
    if(!isButtonSelected){
      console.error("No size selected")
      return;
    }

    console.log(variants)
    
    const productAdded = {
      title,
      productImage,
      quantity: Number(quantities) || 1, 
      productPrice, 
      variants
    }

    const productVariantID = sizeInfo?.id
    if(!productVariantID) {
      console.error("Variant ID is missing")
      return;
    }

    const selectedQuantity = quantity[isButtonSelected] || 1;

    try {
      if(!productVariantID) {
        return;
      }

      let shopifyCartId: string | undefined = Cookies.get('cartId');
      let cartJustCreated = false;

      if (!shopifyCartId) {
        const response = await fetch('/api/shopifyCart/createCart', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({
            lines: [{
              merchandiseId: productVariantID,
              quantity: selectedQuantity,
              attributes: [
                { key: sizeDetails.name, value: sizeDetails.value }
              ]
            }]
          })
        });

        if (!response.ok) {
          throw new Error('Failed to add product to cart')
        }
        const cartData:ShopifyCartResponse = await response.json();
        if(cartData.cart.id){
          shopifyCartId = cartData.cart.id;
          Cookies.set('cartId', shopifyCartId as string, { expires: 7 });
          setCartId(shopifyCartId)
          cartJustCreated = true;
        } else {
          console.error("Cart ID not found in response:", cartData);
          return;
        }
      } else {
        setCartId(shopifyCartId)
      }

      const lineItems:LineItemTypes[] = [{
        merchandiseId: productVariantID,
        quantity: selectedQuantity,
        attributes: [
          { key: sizeDetails.name, value: sizeDetails.value }
        ]
      }]

      setIsItemAddedToCart('loading')
      setIsCartLoading(true);
      setCartError(null);
      if (cartJustCreated) {
        // Only refresh cart, do NOT add item again
        const mappedCart = await refreshCart(shopifyCartId, dispatch);
        // Check if the expected item and quantity are present
        const found = mappedCart?.find(
          item => item.variantId === productVariantID && item.quantity === selectedQuantity
        );
        if (found) {
          setIsItemAddedToCart('added');
          trackAddToBag({
            title,
            size: sizeDetails.value,
            quantity: selectedQuantity,
            price: Number(productPrice),
            currencyCode: productCurrency,
          });
          setIsCartOpen(true);
          setCartError(null);
          console.log("Product added to cart successfully (cart created)");
        } else {
          setIsItemAddedToCart('default');
          setCartError('There was a problem adding the item to your cart. Please try again.');
        }
        setIsCartLoading(false);
      } else {
        await addItemToCart(shopifyCartId, lineItems)
        setIsCartLoading(false);
      }

     } catch(error){
       console.error('Error creating cart:', error);
       return null;
     }


      async function addItemToCart(shopifyCartId:string, lineItems:LineItemTypes[]){
        
        if(!shopifyCartId && lineItems.length === 0){
          return;
        }
      

          try {
            const selectedQuantity = quantity[isButtonSelected!] || 1;


           const productVariantID = sizeInfo?.id
           if(!productVariantID) {
             console.error("Variant ID is missing")
             return;
           }
           if (!productVariantID || typeof productVariantID !== 'string' || productVariantID.trim() === '') {
             setCartError('Invalid product variant. Please select a size.');
             return;
           }
           const cartItem: CartItem = {
             id: `temp_${productVariantID}`,
             title: title,
             price: Number(productPrice),
             quantity: selectedQuantity,
             image: productImage,
             currencyCode: productCurrency,
             size: {
               name: sizeDetails?.name ?? '',
               value: sizeDetails?.value ?? '',
             },
             variantId: productVariantID,
             merchandise: {
               id: productVariantID,
               image: {
                 src: productImage,
                 altText: null,
               },
               priceV2: {
                 amount: Number(productPrice),
                 currencyCode: productCurrency,
               },
               product: {
                 title: title,
                 handle: variants.edges[0]?.node.product?.handle || "",
                 vendor: variants.edges[0]?.node.product?.vendor || "",
               },
             },
             attributes: [
               {
                 key: "Size",
                 value: sizeDetails.value,
               },
             ],
           };

            if (!sizeDetails || !sizeDetails.value) {
              setCartError('Please select a size.');
              return;
            }
            
            // Do NOT do this:
            // dispatch(addItem(cartItem));
            
            dispatch(setLoading(true));


            const response = await fetch('/api/shopifyCart/addItemToCart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                cartId: shopifyCartId,
                lines: [
                  {
                    merchandiseId: productVariantID,
                    quantity: selectedQuantity,
                    attributes: [
                      {
                        key: sizeDetails.name,
                        value: sizeDetails.value
                      }
                    ]
                  }
                ]
              })
            });
            
            
            if (!response.ok) {
              throw new Error('Failed to add item to cart');
            }
            
            // Refresh cart to get the correct line IDs from Shopify
            await refreshCart(shopifyCartId, dispatch);
            
            setIsItemAddedToCart('added')
            trackAddToBag({
              title,
              size: sizeDetails.value,
              quantity: selectedQuantity,
              price: Number(productPrice),
              currencyCode: productCurrency,
            });
            setIsCartOpen(true)
            console.log("Product added to cart successfully");
          } catch(error) {
            dispatch(setError(error instanceof Error ? error.message : 'Failed to add item'));
            console.error("Error adding item to cart:", error)
          } finally {
            dispatch(setLoading(false));
          }
        
      }
    
  }


  // Add descriptionHtml, collection
  const accordionData = getAccordionData(descriptionHtml, collectionItem);



  return (
    <aside className='xl:absolute xl:z-1 xl:top-12 xl:text-lg xl:mx-0 mx-2 xl:ml-4 text-sm flex justify-items-center flex-col w-fit gap-5 font-bold cursor-pointer'>
      <div className='prodDetailsOptionsBox p-3 xl:text-xl lg:text-lg text-sm flex gap-10 w-2xl rounded-lg border-black'>
        <p className='text-lg font-extra bold'>{title}</p>
        <p className="flex items-center text-sm">{formatPrice(priceRange)}</p>
      </div>

      <section className="flex flex-col">
      {/* Size options display buttons */}
      <h2 className="prodDetailsOptionsBox w-fit px-3 py-1 mb-2 text-sm" aria-live="polite">
        {allSoldOut
          ? 'Sold out'
          : canAddToCart
            ? `Only ${quantityAvailable} item(s) remaining`
            : 'Please select a Size'}
      </h2>
      <div
        className='flex flex-row justify-around xl:gap-8 gap-2 w-fit'
        key={productVariants.id}
      >
        {variants.edges.map((item: any, index: any) => {
          const prices = item.node;
          const soldOut = isSoldOut(prices);
          const sizeLabel = prices.selectedOptions[1]?.value || prices.selectedOptions[0]?.value || 'N/A';
          return (
            <button
              key={index}
              id={prices.id}
              disabled={soldOut}
              aria-pressed={isButtonSelected === prices.id}
              aria-label={soldOut ? `${sizeLabel}, sold out` : undefined}
              onClick={(e) => selectSize(e, prices.id)}
              className={`
                ${isButtonSelected === prices.id ? `glassBox-green` : `glassBox`} rounded-xl p-3 transition-colors duration-200 ${soldOut ? 'cursor-not-allowed text-zinc-400 line-through' : 'cursor-pointer'}`}
            >
              {sizeLabel}
            </button>
          );
        })}
      </div>
      </section>



        {/* Quantity stepper. Always rendered so Add to Cart doesn't move when a size is picked. */}
        <div className={`flex gap-5 w-fit mx-auto px-1 mt-2 ${canAddToCart ? '' : 'opacity-40'}`}>
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!canAddToCart}
            onClick={() => isButtonSelected && decreaseAmt(isButtonSelected)}
            className="flex self-center enabled:hover:bg-orange-400 p-3 rounded-lg"
          >
            <FaMinus />
          </button>
          <span className='font-bold text-lg bg-gray-200 p-4'>
            {isButtonSelected ? quantity[isButtonSelected] || 1 : 1}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!canAddToCart}
            onClick={() => isButtonSelected && increaseAmt(isButtonSelected, quantityAvailable)}
            className="flex self-center enabled:hover:bg-orange-400 p-3 rounded-lg"
          >
            <FaPlus />
          </button>
        </div>

        {/* Add to Cart button */}
        <button
          disabled={!canAddToCart || isItemAddedToCart === 'loading'}
          className={
            (!canAddToCart || isItemAddedToCart === 'loading'
              ? 'prodDetailsOptionsBox'
              : 'addToCartBox text-zinc-800 font-semibold text-xl cursor-pointer') + ' p-4 rounded-lg text-lg font-semibold'
          }
          onClick={() => {
            if (canAddToCart && isItemAddedToCart !== 'loading') {
              // Only pass the selected variant's quantity
              AddToCart({
                title,
                productImage,
                quantities: isButtonSelected ? quantity[isButtonSelected] || 1 : 1,
                productPrice,
                variants,
                isButtonSelected,
              });
            }
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isItemAddedToCart}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
              className="inline-block"
            >
              {isItemAddedToCart === 'default' &&
                (allSoldOut ? 'Sold out' : canAddToCart ? 'Add to Cart' : 'Select a size')}
              {isItemAddedToCart === 'loading' && 'One moment, adding item to cart'}
              {isItemAddedToCart === 'added' && 'Item added to Cart'}
            </motion.span>
          </AnimatePresence>
        </button>

        {isDenim({ collections }) && (
          <p className="prodDetailsOptionsBox w-fit px-3 py-2 text-sm font-normal">
            {MADE_TO_ORDER_NOTE}
          </p>
        )}

        {/* Loader and error UI */}
        {isCartLoading && (
          <div className="cart-loader">Adding to cart...</div>
        )}
        {cartError && (
          <div className="cart-error text-red-600 font-bold">{cartError}</div>
        )}


        {/* Product information rendered by an accordion */}
        {accordionData.map((data) => (
          <Accordion
            key={data.id}
            data={data}
            isActive={activeAccordionId === data.id}
            toggleAccordion={() =>
              setActiveAccordionId((previd) =>
                previd === data.id ? null : data.id
              )
            }
          />
        ))}
    </aside>
  )
}