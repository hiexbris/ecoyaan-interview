'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PackageCheck, ArrowRight, Heart, RotateCcw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCheckoutStore } from '@/store/useCheckoutStore';
import confetti from 'canvas-confetti';

export default function SuccessPage() {
  const router = useRouter();
  const { orderCompleted, setOrderCompleted, resetInitialization, lastOrderEmail } = useCheckoutStore();
  const [mounted, setMounted] = useState(false);
  const [orderDetails, setOrderDetails] = useState({ id: '', email: '' });

  useEffect(() => {
    setMounted(true);
    
    // Guard against direct URL access without paying
    if (!orderCompleted) {
      router.replace('/');
      return;
    }

    setOrderDetails({
      id: `ECO-${Math.floor(Math.random() * 1000000)}`,
      email: lastOrderEmail, // ← real email from the shipping form
    });

    const end = Date.now() + 1.5 * 1000;
    const colors = ['#059669', '#34d399', '#fcd34d'];

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

  }, [orderCompleted, router]);

  const handleContinueShopping = () => {
    setOrderCompleted(false);
    router.push('/');
  };

  const handleResetCart = () => {
     resetInitialization();
     // Since the Home page automatically fetches initial data if cart is empty,
     // routing them there resets the mock scenario automatically.
     router.push('/');
  }

  // Prevent flash of success UI if they are about to be redirected
  if (!mounted || !orderCompleted) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 md:py-24 flex items-center justify-center min-h-[80vh]">
      <Card className="w-full text-center p-6 sm:p-12 border-none shadow-xl shadow-emerald-900/5 bg-gradient-to-b from-white to-emerald-50/50">
        <CardContent className="flex flex-col items-center pt-8">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-8 relative">
             <div className="absolute inset-0 bg-emerald-200 rounded-full animate-ping opacity-20" />
            <PackageCheck className="w-12 h-12 text-emerald-600 relative z-10" />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
            Order Successful!
          </h1>
          
          <p className="text-lg text-slate-600 mb-2">
            Thank you for shopping sustainably. Your order <span className="font-semibold text-slate-900">{orderDetails.id}</span> has been confirmed.
          </p>
          <p className="text-slate-500 mb-10 flex items-center justify-center">
            A confirmation email has been sent <Heart className="w-4 h-4 ml-2 text-emerald-500 fill-emerald-500" />
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button size="lg" onClick={handleContinueShopping} className="shadow-lg shadow-emerald-600/20 min-w-[200px]">
              Continue Shopping
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <Button size="lg" variant="outline" onClick={handleResetCart} className="min-w-[200px]">
              <RotateCcw className="mr-2 w-4 h-4" />
              Reset Mock Cart Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
