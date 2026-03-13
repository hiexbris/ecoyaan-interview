import CartClient from './CartClient';
import { prisma } from '@/lib/prisma';

export default async function Home() {
  // SSR: Fetch products directly from Aiven PostgreSQL via Prisma
  // This is secure because pricing data comes from the DB, not a static file  
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });

  const data = {
    cartItems: products.map((p) => ({
      product_id: p.id,
      product_name: p.name,
      product_price: p.price,
      quantity: 1,
      image: p.image,
    })),
    shipping_fee: 50,
    discount_applied: 0,
  };

  return <CartClient initialCart={data} />;
}
