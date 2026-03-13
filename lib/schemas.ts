import { z } from 'zod';

export const shippingSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  pinCode: z.string()
    .length(6, 'PIN Code must be exactly 6 digits')
    .regex(/^\d+$/, 'PIN Code must only contain numbers'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
});

export type ShippingFormValues = z.infer<typeof shippingSchema>;
