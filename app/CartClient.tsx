'use client';

import { useEffect, useState } from 'react';
import { useCheckoutStore, CartItem } from '@/store/useCheckoutStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Stepper } from '@/components/ui/Stepper';
import { Button } from '@/components/ui/Button';
import { OrderSummary } from '@/components/ui/OrderSummary';
import { CartItemComponent } from '@/components/ui/CartItem';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface CartClientProps {
  initialCart: {
    cartItems: CartItem[];
    shipping_fee: number;
    discount_applied: number;
  };
}

export default function CartClient({ initialCart }: CartClientProps) {
  const router = useRouter();
  const { cartItems, setInitialCart, resetInitialization } = useCheckoutStore();
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate the store safely on the client
  useEffect(() => {
    setInitialCart(initialCart.cartItems, initialCart.shipping_fee, initialCart.discount_applied);
    setIsHydrated(true);
  }, [initialCart, setInitialCart]);

  // Prevent hydration mismatch by returning a skeleton or null initially
  if (!isHydrated) return null;

  const isCartEmpty = cartItems.length === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-8 text-center md:text-left tracking-tight">Checkout</h1>
      <Stepper currentStep={1} />

      {isCartEmpty ? (
        <Card className="max-w-md mx-auto mt-12 text-center py-12">
          <CardContent className="flex flex-col items-center">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-800 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 mb-8 max-w-xs mx-auto">
              Looks like you haven't added any sustainable items to your cart yet.
            </p>
            <Button onClick={() => { resetInitialization(); window.location.reload(); }} variant="primary">
              Reload Mock Data
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12 animate-in fade-in duration-500">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Cart Items</span>
                  <span className="text-sm font-normal text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 sm:p-6">
                <div className="px-4 sm:px-0">
                  {cartItems.map((item) => (
                    <CartItemComponent key={item.product_id} item={item} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderSummary />
                <Button 
                  className="w-full mt-8 group" 
                  size="lg"
                  onClick={() => router.push('/checkout')}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                 🔒 Secure, encrypted checkout
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
