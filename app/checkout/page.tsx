'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Stepper } from '@/components/ui/Stepper';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useCheckoutStore } from '@/store/useCheckoutStore';
import { shippingSchema, ShippingFormValues } from '@/lib/schemas';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, shippingAddress, setShippingAddress } = useCheckoutStore();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingFormValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: shippingAddress || {
      fullName: '',
      email: '',
      phone: '',
      pinCode: '',
      city: '',
      state: '',
    },
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (mounted && cartItems.length === 0) {
      router.push('/');
    }
  }, [mounted, cartItems, router]);

  const onSubmit = (data: ShippingFormValues) => {
    setShippingAddress(data);
    router.push('/payment');
  };

  if (!mounted || cartItems.length === 0) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 flex flex-col min-h-screen">
      <h1 className="text-3xl font-bold text-slate-900 mb-8 text-center md:text-left tracking-tight">Shipping Details</h1>
      
      <Stepper currentStep={2} />

      <Card className="mt-8 shadow-sm">
        <CardHeader>
          <CardTitle>Where should we send your order?</CardTitle>
          <p className="text-slate-500 text-sm mt-1">
             We offset 100% of carbon emissions for all deliveries. 🌿
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Full Name"
                placeholder="Eleanor Shellstrop"
                {...register('fullName')}
                error={errors.fullName?.message}
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="eleanor@example.com"
                {...register('email')}
                error={errors.email?.message}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Phone Number"
                type="tel"
                placeholder="9876543210"
                {...register('phone')}
                error={errors.phone?.message}
              />
              <Input
                label="PIN Code"
                placeholder="110001"
                {...register('pinCode')}
                error={errors.pinCode?.message}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="City"
                placeholder="New Delhi"
                {...register('city')}
                error={errors.city?.message}
              />
              <Input
                label="State"
                placeholder="Delhi"
                {...register('state')}
                error={errors.state?.message}
              />
            </div>

            <div className="flex justify-between items-center pt-8 mt-8 border-t border-slate-100">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => router.push('/')}
                className="text-slate-500 hover:text-slate-800 hidden md:inline-flex"
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Cart
              </Button>
              
              <Button type="submit" size="lg" className="w-full md:w-auto mt-4 md:mt-0">
                Continue to Payment
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
            
             <Button 
                type="button" 
                variant="ghost" 
                onClick={() => router.push('/')}
                className="w-full text-slate-500 hover:text-slate-800 md:hidden mt-4"
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Cart
              </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
