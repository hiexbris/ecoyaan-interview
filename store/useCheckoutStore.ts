import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  product_id: number;
  product_name: string;
  product_price: number;
  quantity: number;
  image: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  pinCode: string;
  city: string;
  state: string;
}

interface CheckoutState {
  cartItems: CartItem[];
  shippingFee: number;
  discountApplied: number;
  shippingAddress: ShippingAddress | null;
  orderCompleted: boolean;
  hasInitialized: boolean;
  lastOrderEmail: string;
  
  // Actions
  setInitialCart: (items: CartItem[], fee: number, discount: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  setShippingAddress: (address: ShippingAddress) => void;
  clearCart: () => void;
  setOrderCompleted: (completed: boolean) => void;
  resetInitialization: () => void;
  setLastOrderEmail: (email: string) => void;
  
  // We'll compute subtotal and total dynamically in components but keep basic state here
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      cartItems: [],
      shippingFee: 0,
      discountApplied: 0,
      shippingAddress: null,
      orderCompleted: false,
      hasInitialized: false,
      lastOrderEmail: '',

      setInitialCart: (items, fee, discount) =>
        set((state) => {
           if (state.hasInitialized) {
              if (state.cartItems.length === 0) return state; // Do not auto-refill an emptied cart!
              
              const mergedItems = state.cartItems.map(existingItem => {
                 const apiItem = items.find(i => i.product_id === existingItem.product_id);
                 return apiItem ? { ...apiItem, quantity: existingItem.quantity } : existingItem;
              });
              return { cartItems: mergedItems };
           }

           return {
             cartItems: items,
             shippingFee: fee,
             discountApplied: discount,
             hasInitialized: true
           }
        }),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.product_id === id ? { ...item, quantity: Math.max(1, quantity) } : item
          ),
        })),

      removeItem: (id) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.product_id !== id),
        })),

      setShippingAddress: (address) =>
        set(() => ({
          shippingAddress: address,
        })),

      clearCart: () =>
        set(() => ({
          cartItems: [],
          shippingAddress: null,
          shippingFee: 0,
          discountApplied: 0,
        })),
        
      setOrderCompleted: (completed) => 
        set(() => ({ orderCompleted: completed })),
        
      resetInitialization: () =>
        set(() => ({ hasInitialized: false, orderCompleted: false })),

      setLastOrderEmail: (email) =>
        set(() => ({ lastOrderEmail: email })),
    }),
    {
      name: 'ecoyaan-checkout-storage',
    }
  )
);
