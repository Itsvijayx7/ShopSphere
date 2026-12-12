import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, readStorage } from '../../services/storageService';

const SEEDED_ORDERS = [
  {
    id: 'ORD-84921',
    userId: 'usr_demo_01',
    createdAt: '2026-08-18T14:22:00.000Z',
    status: 'Delivered',
    customer: {
      fullName: 'Alex Morgan',
      email: 'demo@shopsphere.com',
      phone: '+1 (415) 890-3412',
    },
    shippingAddress: {
      street: '742 Evergreen Terrace, Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
    },
    deliveryMethod: { id: 'standard', label: 'Standard Shipping', price: 0 },
    paymentSummary: 'Demo Card ending in 4242',
    couponCode: 'WELCOME15',
    items: [
      {
        productId: 'ss-elec-01',
        name: 'Studio AirPods Max Acoustic Headphones',
        brand: 'Apple',
        category: 'Electronics',
        price: 494.1,
        quantity: 1,
        color: { name: 'Silver', hex: '#D4D4D8' },
        size: 'One Size',
        image:
          'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp',
      },
    ],
    totals: {
      subtotal: 494.1,
      couponDiscount: 74.12,
      shippingCost: 0,
      tax: 33.6,
      grandTotal: 453.58,
    },
  },
  {
    id: 'ORD-85304',
    userId: 'usr_demo_01',
    createdAt: '2026-09-29T10:15:00.000Z',
    status: 'Delivered',
    customer: {
      fullName: 'Alex Morgan',
      email: 'demo@shopsphere.com',
      phone: '+1 (415) 890-3412',
    },
    shippingAddress: {
      street: '742 Evergreen Terrace, Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
    },
    deliveryMethod: { id: 'express', label: 'Express Air', price: 24 },
    paymentSummary: 'Apple Pay Express (Mock)',
    couponCode: null,
    items: [
      {
        productId: 'ss-home-01',
        name: 'Saarinen Executive Lounge Chair',
        brand: 'Knoll Studio',
        category: 'Home & Living',
        price: 382.5,
        quantity: 1,
        color: { name: 'Slate Charcoal', hex: '#27272A' },
        size: 'Standard',
        image:
          'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp',
      },
      {
        productId: 'ss-beau-01',
        name: 'Noir Botanical Eau de Parfum',
        brand: 'Atelier Noir',
        category: 'Beauty',
        price: 112.2,
        quantity: 1,
        color: { name: '100ml Flacon', hex: '#18181B' },
        size: '100 ml',
        image:
          'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp',
      },
    ],
    totals: {
      subtotal: 494.7,
      couponDiscount: 0,
      shippingCost: 24,
      tax: 39.58,
      grandTotal: 558.28,
    },
  },
  {
    id: 'ORD-86012',
    userId: 'usr_demo_01',
    createdAt: '2026-11-12T17:40:00.000Z',
    status: 'In Transit',
    customer: {
      fullName: 'Alex Morgan',
      email: 'demo@shopsphere.com',
      phone: '+1 (415) 890-3412',
    },
    shippingAddress: {
      street: '450 Townsend Street',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
    },
    deliveryMethod: { id: 'standard', label: 'Standard Shipping', price: 0 },
    paymentSummary: 'Demo Card ending in 4242',
    couponCode: null,
    items: [
      {
        productId: 'ss-fash-01',
        name: 'Court Heritage High-Top Sneakers',
        brand: 'Nike',
        category: 'Fashion',
        price: 161.5,
        quantity: 1,
        color: { name: 'Crimson / Obsidian', hex: '#DC2626' },
        size: 'US 10',
        image:
          'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
      },
      {
        productId: 'ss-acc-02',
        name: 'Wayfarer Polarized Acetate Sunglasses',
        brand: 'Vesper Optics',
        category: 'Accessories',
        price: 92.65,
        quantity: 1,
        color: { name: 'Matte Onyx', hex: '#09090B' },
        size: 'One Size',
        image: 'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp',
      },
    ],
    totals: {
      subtotal: 254.15,
      couponDiscount: 0,
      shippingCost: 0,
      tax: 20.33,
      grandTotal: 274.48,
    },
  },
];

const persistedOrders = readStorage(STORAGE_KEYS.ORDERS, null);

const initialState = {
  items: Array.isArray(persistedOrders) ? persistedOrders : SEEDED_ORDERS,
  lastOrderId: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    placeOrder(state, action) {
      const order = action.payload;
      state.items.unshift(order);
      state.lastOrderId = order.id;
    },
    cancelOrder(state, action) {
      const orderId = action.payload;
      const target = state.items.find((o) => o.id === orderId);
      if (target && (target.status === 'Confirmed' || target.status === 'In Transit')) {
        target.status = 'Cancelled';
      }
    },
    resetDemoOrders(state) {
      state.items = SEEDED_ORDERS;
      state.lastOrderId = null;
    },
  },
});

export const { placeOrder, cancelOrder, resetDemoOrders } = ordersSlice.actions;

export default ordersSlice.reducer;
