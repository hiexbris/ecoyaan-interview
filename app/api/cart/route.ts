import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { id: 'asc' },
    });

    return NextResponse.json({
      cartItems: products.map((p) => ({
        product_id: p.id,
        product_name: p.name,
        product_price: p.price,
        quantity: 1, // default quantity
        image: p.image,
      })),
      shipping_fee: 50,
      discount_applied: 0,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
