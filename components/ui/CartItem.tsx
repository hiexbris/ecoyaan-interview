import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCheckoutStore, CartItem } from '@/store/useCheckoutStore';
import { Button } from './Button';
import { formatCurrency } from '@/lib/currency';

export function CartItemComponent({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCheckoutStore();

  return (
    <div className="flex gap-4 py-6 border-b border-slate-100 last:border-0">
      {/* Product Image */}
      <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
        <Image 
          src={item.image} 
          alt={item.product_name} 
          fill 
          className="object-cover" 
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>

      {/* Details & Controls */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <h4 className="font-medium text-slate-800 line-clamp-2 md:text-lg">
            {item.product_name}
          </h4>
          <span className="font-semibold text-slate-900 shrink-0 ml-4">
            {formatCurrency(item.product_price * item.quantity)}
          </span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4">
          {/* Quantity Controls */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-emerald-600 disabled:opacity-50 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              aria-label="Decrease quantity"
            >
              <Minus size={16} />
            </button>
            <span className="w-4 text-center font-medium text-slate-700">{item.quantity}</span>
            <button 
              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-emerald-600 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              aria-label="Increase quantity"
            >
              <Plus size={16} />
            </button>
          </div>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => removeItem(item.product_id)}
            className="text-slate-400 hover:text-red-500 hover:bg-red-50 px-3"
            aria-label={`Remove ${item.product_name}`}
          >
            <Trash2 size={18} className="md:mr-2" />
            <span className="hidden md:inline">Remove</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
