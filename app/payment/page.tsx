'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ArrowLeft, Truck, CheckCircle2 } from 'lucide-react';
import { Stepper } from '@/components/ui/Stepper';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { OrderSummary } from '@/components/ui/OrderSummary';
import { useCheckoutStore } from '@/store/useCheckoutStore';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function PaymentPage() {
  const router = useRouter();
  const { cartItems, shippingAddress, clearCart, setOrderCompleted, setLastOrderEmail } = useCheckoutStore();
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const razorpayLoaded = useRef(false);

  useEffect(() => {
    setMounted(true);
    // Load Razorpay checkout script
    if (!razorpayLoaded.current) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.head.appendChild(script);
      razorpayLoaded.current = true;
    }
  }, []);

  useEffect(() => {
    if (mounted && !isProcessing) {
      if (cartItems.length === 0) router.push('/');
      else if (!shippingAddress) router.push('/checkout');
    }
  }, [mounted, cartItems, shippingAddress, isProcessing, router]);

  const handlePayment = async () => {
    if (!shippingAddress) return;
    setIsProcessing(true);

    try {
      // Step 1: Create a Razorpay order on OUR backend
      // Backend will fetch real prices from Aiven DB - frontend cannot manipulate this
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
          shippingAddress,
        }),
      });

      if (!res.ok) throw new Error('Failed to create order');
      const { orderId, amount, currency, keyId } = await res.json();

      // Step 2: Open the Razorpay payment modal
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Ecoyaan',
        description: 'Sustainable Checkout',
        order_id: orderId,
        prefill: {
          name: shippingAddress.fullName,
          email: shippingAddress.email,
          contact: shippingAddress.phone,
        },
        theme: { color: '#059669' },
        handler: function () {
          // Payment successful — Razorpay will call our webhook to confirm
          // Save email BEFORE clearing the cart so success page can show it
          setLastOrderEmail(shippingAddress.email);
          setOrderCompleted(true);
          clearCart();
          router.replace('/success');
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });

      rzp.open();
    } catch (error) {
      console.error('Payment error:', error);
      setIsProcessing(false);
    }
  };

  if (!mounted || cartItems.length === 0 || !shippingAddress) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-8 text-center md:text-left tracking-tight">Review &amp; Pay</h1>
      
      <Stepper currentStep={3} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        
        {/* Left Column: Details Review */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="flex items-center text-lg">
                <Truck className="w-5 h-5 mr-2 text-emerald-600" />
                Shipping Information
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.push('/checkout')}
                className="text-emerald-700 hover:text-emerald-800"
              >
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="font-semibold text-slate-900 mb-1">{shippingAddress.fullName}</p>
                  <p>{shippingAddress.email}</p>
                  <p>+91 {shippingAddress.phone}</p>
                </div>
                <div>
                  <p>{shippingAddress.city}, {shippingAddress.state}</p>
                  <p>PIN: {shippingAddress.pinCode}</p>
                  <p className="mt-2 text-emerald-600 font-medium flex items-center">
                     <CheckCircle2 className="w-4 h-4 mr-1 inline" /> Standard Carbon-Neutral Delivery
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Button 
            variant="ghost" 
            onClick={() => router.push('/checkout')}
            className="text-slate-500 hover:text-slate-800 hidden lg:inline-flex"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Shipping
          </Button>
        </div>

        {/* Right Column: Order Summary & Pay */}
        <div className="lg:col-span-1">
          <Card className="sticky top-8 border-emerald-100 shadow-md shadow-emerald-900/5">
            <CardHeader className="bg-emerald-50/50 border-b border-emerald-100 rounded-t-2xl">
              <CardTitle>Final Overview</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <OrderSummary />
              
              <div className="mt-8 pt-6 border-t border-slate-200">
                <Button 
                  className="w-full text-lg shadow-emerald-600/20 shadow-lg" 
                  size="lg"
                  onClick={handlePayment}
                  isLoading={isProcessing}
                >
                  {isProcessing ? 'Opening Payment...' : 'Pay Securely'}
                  {!isProcessing && <ShieldCheck className="ml-2 w-5 h-5" />}
                </Button>
                
                <p className="text-center text-xs text-slate-500 mt-4 leading-relaxed">
                  Powered by Razorpay. Test mode — use card 4111 1111 1111 1111.
                </p>
              </div>
            </CardContent>
          </Card>
          
           <Button 
              variant="ghost" 
              onClick={() => router.push('/checkout')}
              className="w-full mt-4 text-slate-500 hover:text-slate-800 lg:hidden"
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Shipping
            </Button>
        </div>
      </div>
    </div>
  );
}
