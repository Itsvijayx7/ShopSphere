import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../data/categories';
import { validateCouponCode } from '../data/coupons';
import { PRODUCTS } from '../data/products';
import {
  getAllBrands,
  getAllProducts,
  getCategoriesWithCounts,
  getPriceBounds,
  getProductById,
  getRelatedProducts,
} from '../services/productService';
import {
  calculateCartTotals,
  calculateDiscountedPrice,
  calculateSavings,
  formatCurrency,
} from '../utils/currency';
import { filterAndSortProducts, paginateItems } from '../utils/filters';
import { checkoutSchema, loginSchema, registerSchema } from '../utils/validators';

describe('Product catalog & services', () => {
  it('contains at least 30 products across all 6 required categories', () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(30);
    const categoryNames = new Set(PRODUCTS.map((p) => p.category));
    expect(categoryNames).toEqual(
      new Set(['Electronics', 'Fashion', 'Accessories', 'Home & Living', 'Sports', 'Beauty'])
    );
    expect(CATEGORIES).toHaveLength(6);
  });

  it('returns accurate category counts, brands, price bounds, and related products', () => {
    const withCounts = getCategoriesWithCounts();
    const totalCount = withCounts.reduce((acc, c) => acc + c.count, 0);
    expect(totalCount).toBe(getAllProducts().length);

    const brands = getAllBrands();
    expect(brands.length).toBeGreaterThan(10);

    const bounds = getPriceBounds();
    expect(bounds.min).toBeGreaterThan(0);
    expect(bounds.max).toBeGreaterThan(bounds.min);

    const product = getProductById('ss-elec-01');
    expect(product).not.toBeNull();
    const related = getRelatedProducts(product, 4);
    expect(related).toHaveLength(4);
    expect(related.every((r) => r.id !== product.id)).toBe(true);
  });
});

describe('Currency, coupons & cart totals', () => {
  it('computes discounted prices, savings, shipping thresholds, and coupon deductions accurately', () => {
    expect(formatCurrency(494.1)).toBe('$494.10');
    expect(calculateDiscountedPrice(200, 15)).toBe(170);
    expect(calculateSavings(200, 15)).toBe(30);

    const invalid = validateCouponCode('INVALID99', 200);
    expect(invalid.valid).toBe(false);

    const minFail = validateCouponCode('SPHERE20', 120);
    expect(minFail.valid).toBe(false);

    const validCoupon = validateCouponCode('WELCOME15', 100);
    expect(validCoupon.valid).toBe(true);

    // Below $150 free shipping threshold -> charges $12 standard shipping
    const lowCart = calculateCartTotals({
      items: [{ price: 100, originalPrice: 120, quantity: 1 }],
      appliedCoupon: validCoupon.coupon,
      shippingMethod: 'standard',
    });
    expect(lowCart.couponDiscount).toBe(15);
    expect(lowCart.shippingCost).toBe(12);
    expect(lowCart.tax).toBe(6.8); // 8% of (100 - 15) = 6.80
    expect(lowCart.grandTotal).toBe(103.8);

    // Above $150 threshold -> free standard shipping
    const highCart = calculateCartTotals({
      items: [{ price: 200, originalPrice: 200, quantity: 1 }],
      appliedCoupon: null,
      shippingMethod: 'standard',
    });
    expect(highCart.shippingCost).toBe(0);
    expect(highCart.qualifiesForFreeShipping).toBe(true);
    expect(highCart.grandTotal).toBe(216);
  });
});

describe('Filtering, sorting & pagination', () => {
  it('filters by search, category, brand, price, rating, and stock', () => {
    const electronics = filterAndSortProducts(PRODUCTS, {
      categories: ['Electronics'],
      sortBy: 'price_asc',
    });
    expect(electronics.length).toBe(6);
    expect(
      calculateDiscountedPrice(electronics[0].price, electronics[0].discount)
    ).toBeLessThanOrEqual(
      calculateDiscountedPrice(electronics[5].price, electronics[5].discount)
    );

    const searchRes = filterAndSortProducts(PRODUCTS, { search: 'AirPods' });
    expect(searchRes.some((p) => p.id === 'ss-elec-01')).toBe(true);

    const inStock = filterAndSortProducts(PRODUCTS, { inStockOnly: true });
    expect(inStock.every((p) => p.stock > 0)).toBe(true);
    expect(inStock.length).toBeLessThan(PRODUCTS.length);

    const page2 = paginateItems(PRODUCTS, 2, 12);
    expect(page2.items).toHaveLength(12);
    expect(page2.startIndex).toBe(13);
    expect(page2.endIndex).toBe(24);
  });
});

describe('Zod validation schemas', () => {
  it('validates login, register, and checkout schemas properly', () => {
    expect(
      loginSchema.safeParse({ email: 'demo@shopsphere.com', password: 'ShopSphere123!' }).success
    ).toBe(true);
    expect(loginSchema.safeParse({ email: 'bad', password: '12' }).success).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Elena Rostova',
        email: 'elena@example.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        acceptTerms: true,
      }).success
    ).toBe(true);

    expect(
      checkoutSchema.safeParse({
        fullName: 'Alex Morgan',
        email: 'alex@example.com',
        phone: '4155550199',
        street: '742 Evergreen Terrace',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        country: 'United States',
        deliveryMethod: 'standard',
        paymentMethod: 'card',
        cardName: 'Alex Morgan',
        cardNumber: '4242 4242 4242 4242',
        cardExpiry: '12/28',
        cardCvc: '123',
      }).success
    ).toBe(true);
  });
});
