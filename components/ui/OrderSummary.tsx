import { useCheckoutStore } from '@/store/useCheckoutStore';
import { formatCurrency } from '@/lib/currency';

export function OrderSummary() {
  const { cartItems, shippingFee, discountApplied } = useCheckoutStore();

  const subtotal = cartItems.reduce((acc, item) => acc + item.product_price * item.quantity, 0);
  const total = subtotal + shippingFee - discountApplied;

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-slate-600">
        <span>Subtotal</span>
        <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
      </div>
      
      <div className="flex justify-between text-slate-600">
        <span>Shipping</span>
        <span className="font-medium text-slate-900">
          {shippingFee === 0 ? <span className="text-emerald-600 font-semibold">Free</span> : formatCurrency(shippingFee)}
        </span>
      </div>
      
      {discountApplied > 0 && (
        <div className="flex justify-between text-emerald-600">
          <span>Discount</span>
          <span className="font-medium">-{formatCurrency(discountApplied)}</span>
        </div>
      )}
      
      <div className="pt-4 mt-4 border-t border-slate-200 flex justify-between items-center text-lg">
        <span className="font-semibold text-slate-800">Total</span>
        <span className="font-bold text-emerald-600 text-xl">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
