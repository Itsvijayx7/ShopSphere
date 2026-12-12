export const DEMO_COUPONS = [
  {
    code: 'WELCOME15',
    type: 'percent',
    value: 15,
    minOrder: 0,
    label: '15% off your entire order',
  },
  {
    code: 'SPHERE20',
    type: 'percent',
    value: 20,
    minOrder: 200,
    label: '20% off orders $200+',
  },
  {
    code: 'SAVE25',
    type: 'fixed',
    value: 25,
    minOrder: 150,
    label: '$25 off orders $150+',
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    value: 12,
    minOrder: 0,
    label: 'Free standard shipping',
  },
];

export function validateCouponCode(rawCode, subtotal = 0) {
  const normalized = (rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: 'Please enter a promo code.' };
  }

  const coupon = DEMO_COUPONS.find((c) => c.code === normalized);
  if (!coupon) {
    return {
      valid: false,
      error: 'Invalid code. Try WELCOME15, SPHERE20, SAVE25, or FREESHIP.',
    };
  }

  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return {
      valid: false,
      error: `${coupon.code} requires a minimum subtotal of $${coupon.minOrder.toFixed(2)}.`,
    };
  }

  return { valid: true, coupon };
}
