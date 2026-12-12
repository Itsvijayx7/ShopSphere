import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'Please accept the terms and privacy notice',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address to subscribe'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .max(24, 'Phone number is too long')
    .or(z.literal('')),
  bio: z.string().trim().max(240, 'Bio must be 240 characters or fewer').optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(2, 'Address label is required (e.g., Home, Studio)'),
  fullName: z.string().trim().min(2, 'Recipient name is required'),
  street: z.string().trim().min(4, 'Street address is required'),
  apartment: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State / Province is required'),
  postalCode: z.string().trim().min(3, 'Postal code is required'),
  country: z.string().trim().min(2, 'Country is required'),
  isDefault: z.boolean().optional(),
});

export const reviewSchema = z.object({
  author: z.string().trim().min(2, 'Please enter your name'),
  rating: z.number().min(1, 'Select a rating').max(5),
  title: z.string().trim().min(3, 'Add a short review headline').max(80),
  comment: z.string().trim().min(10, 'Share at least 10 characters about your experience').max(600),
});

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Valid email is required for your receipt'),
    phone: z.string().trim().min(7, 'Valid phone number is required'),
    street: z.string().trim().min(5, 'Street address is required'),
    apartment: z.string().trim().optional(),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(2, 'State / Province is required'),
    postalCode: z.string().trim().min(3, 'Postal code is required'),
    country: z.string().trim().min(2, 'Country is required'),
    deliveryMethod: z.enum(['standard', 'express', 'priority']),
    paymentMethod: z.enum(['card', 'wallet', 'cod']),
    cardName: z.string().trim().optional(),
    cardNumber: z.string().trim().optional(),
    cardExpiry: z.string().trim().optional(),
    cardCvc: z.string().trim().optional(),
    orderNotes: z.string().trim().max(300).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'card') {
      if (!data.cardName || data.cardName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Cardholder name is required',
          path: ['cardName'],
        });
      }
      const digits = (data.cardNumber || '').replace(/\s+/g, '');
      if (!/^\d{13,19}$/.test(digits)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Enter a 13–19 digit demo card number',
          path: ['cardNumber'],
        });
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry || '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Use MM/YY format',
          path: ['cardExpiry'],
        });
      }
      if (!/^\d{3,4}$/.test(data.cardCvc || '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Enter a 3 or 4 digit security code',
          path: ['cardCvc'],
        });
      }
    }
  });
