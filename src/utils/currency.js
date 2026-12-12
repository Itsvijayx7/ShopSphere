export const FREE_SHIPPING_THRESHOLD = 150;

export const SHIPPING_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard Shipping',
    description: '4–6 business days · Tracked courier',
    price: 12,
    freeEligible: true,
  },
  {
    id: 'express',
    label: 'Express Air',
    description: '2–3 business days · Priority handling',
    price: 24,
    freeEligible: false,
  },
  {
    id: 'priority',
    label: 'Next-Day Priority',
    description: 'Next business day before 12:00 PM',
    price: 39,
    freeEligible: false,
  },
];

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '$0.00';
  return CURRENCY_FORMATTER.format(numeric);
}

export function calculateDiscountedPrice(price, discountPercent = 0) {
  const base = Number(price) || 0;
  const discount = Number(discountPercent) || 0;
  if (discount <= 0) return Number(base.toFixed(2));
  return Number((base * (1 - discount / 100)).toFixed(2));
}

export function calculateSavings(price, discountPercent = 0) {
  const discounted = calculateDiscountedPrice(price, discountPercent);
  return Number(Math.max(0, price - discounted).toFixed(2));
}

export function calculateCartTotals({
  items = [],
  appliedCoupon = null,
  shippingMethod = 'standard',
}) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const originalSubtotal = Number(
    items
      .reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0)
      .toFixed(2)
  );
  const productSavings = Number(Math.max(0, originalSubtotal - subtotal).toFixed(2));

  let couponDiscount = 0;
  let freeShippingFromCoupon = false;

  if (appliedCoupon && subtotal > 0) {
    const meetsMinimum = !appliedCoupon.minOrder || subtotal >= appliedCoupon.minOrder;
    if (meetsMinimum) {
      if (appliedCoupon.type === 'percent') {
        couponDiscount = Number(((subtotal * appliedCoupon.value) / 100).toFixed(2));
      } else if (appliedCoupon.type === 'fixed') {
        couponDiscount = Number(Math.min(subtotal, appliedCoupon.value).toFixed(2));
      } else if (appliedCoupon.type === 'shipping') {
        freeShippingFromCoupon = true;
      }
    }
  }

  const discountedSubtotal = Math.max(0, Number((subtotal - couponDiscount).toFixed(2)));
  const selectedShipping =
    SHIPPING_OPTIONS.find((opt) => opt.id === shippingMethod) || SHIPPING_OPTIONS[0];

  let shippingCost = 0;
  if (items.length > 0) {
    if (freeShippingFromCoupon) {
      shippingCost = selectedShipping.id === 'standard' ? 0 : Math.max(0, selectedShipping.price - 12);
    } else if (selectedShipping.freeEligible && discountedSubtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingCost = 0;
    } else {
      shippingCost = selectedShipping.price;
    }
  }

  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const grandTotal = Number((discountedSubtotal + shippingCost + tax).toFixed(2));
  const amountToFreeShipping = Math.max(
    0,
    Number((FREE_SHIPPING_THRESHOLD - discountedSubtotal).toFixed(2))
  );

  return {
    itemCount,
    subtotal,
    originalSubtotal,
    productSavings,
    couponDiscount,
    shippingCost,
    tax,
    grandTotal,
    amountToFreeShipping,
    qualifiesForFreeShipping: discountedSubtotal >= FREE_SHIPPING_THRESHOLD || freeShippingFromCoupon,
    selectedShipping,
  };
}
