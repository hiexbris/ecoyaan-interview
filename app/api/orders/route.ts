import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// ✅ Server-side validation schema — same rules as the frontend, but enforced on the server
// This means even if someone bypasses the UI and calls the API directly, bad data gets rejected.
const orderRequestSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, 'Cart cannot be empty'),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
    pinCode: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
    city: z.string().min(2),
    state: z.string().min(2),
  }),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate incoming request against the schema
    const parsed = orderRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { items, shippingAddress } = parsed.data;

    // ✅ SECURE: Fetch real prices from the database — never trust the client
    const productIds = items.map((i) => i.product_id);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const SHIPPING_FEE = 50;
    let subtotal = 0;
    const lineItems = items.map((item) => {
      const product = products.find((p) => p.id === item.product_id) as typeof products[0] | undefined;
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      subtotal += product.price * item.quantity;
      return { product, quantity: item.quantity, price: product.price };
    });

    const totalAmount = subtotal + SHIPPING_FEE;
    const receipt = `rcpt_${Date.now()}`;

    // Create a Razorpay order on the server (amount is in paise = INR * 100)
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      receipt,
    });

    // Persist the order in our database with status "CREATED"
    await prisma.order.create({
      data: {
        id: razorpayOrder.id,
        receipt,
        amount: totalAmount,
        status: 'CREATED',
        shippingFee: SHIPPING_FEE,
        discount: 0,
        customerName: shippingAddress.fullName,
        customerEmail: shippingAddress.email,
        customerPhone: shippingAddress.phone,
        address: `${shippingAddress.city}, ${shippingAddress.state}`,
        city: shippingAddress.city,
        state: shippingAddress.state,
        pinCode: shippingAddress.pinCode,
        items: {
          create: lineItems.map((li) => ({
            productId: li.product.id,
            quantity: li.quantity,
            price: li.price,
          })),
        },
      },
    });

    return NextResponse.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
