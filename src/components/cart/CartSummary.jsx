import { ArrowRight, Check, ShieldCheck, Tag, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { DEMO_COUPONS, validateCouponCode } from '../../data/coupons';
import { applyCoupon, removeCoupon } from '../../store/slices/cartSlice';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  formatCurrency,
} from '../../utils/currency';

export default function CartSummary({ showCheckoutButton = true }) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { items, appliedCoupon, shippingMethod } = useSelector((state) => state.cart);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const totals = calculateCartTotals({ items, appliedCoupon, shippingMethod });
  const shippingProgress = Math.min(
    100,
    Math.round(((totals.subtotal - totals.couponDiscount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = validateCouponCode(couponInput, totals.subtotal);
    if (!res.valid) {
      setCouponError(res.error);
      return;
    }
    setCouponError('');
    dispatch(applyCoupon(res.coupon));
    setCouponInput('');
    showToast({
      title: `Promo code ${res.coupon.code} applied`,
      description: res.coupon.label,
      type: 'success',
    });
  };

  const handleQuickApply = (code) => {
    const res = validateCouponCode(code, totals.subtotal);
    if (!res.valid) {
      setCouponError(res.error);
      return;
    }
    setCouponError('');
    dispatch(applyCoupon(res.coupon));
    showToast({
      title: `Promo code ${res.coupon.code} applied`,
      description: res.coupon.label,
      type: 'success',
    });
  };

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
        Order Summary
      </h2>

      {/* Free Shipping Meter */}
      <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <Truck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          {totals.qualifiesForFreeShipping ? (
            <span>You unlocked complimentary standard shipping!</span>
          ) : (
            <span>
              Add <strong>{formatCurrency(totals.amountToFreeShipping)}</strong> more for free
              standard shipping
            </span>
          )}
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-zinc-950 transition-all duration-300 dark:bg-white"
            style={{ width: `${totals.qualifiesForFreeShipping ? 100 : shippingProgress}%` }}
          />
        </div>
      </div>

      {/* Coupon Code */}
      <div className="mt-5">
        {appliedCoupon ? (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/40">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>{appliedCoupon.code}</strong> · {appliedCoupon.label}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dispatch(removeCoupon())}
              aria-label="Remove coupon"
              className="rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label htmlFor="cart-coupon-input" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Promo Code
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  id="cart-coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    if (couponError) setCouponError('');
                  }}
                  placeholder="Enter code (e.g. WELCOME15)"
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-9 text-xs uppercase text-zinc-950 placeholder:normal-case placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
              <button
                type="submit"
                className="h-10 shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                Apply
              </button>
            </div>
            {couponError ? (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {couponError}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-zinc-400">Try:</span>
              {DEMO_COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleQuickApply(c.code)}
                  className="rounded-md border border-zinc-200 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
                >
                  {c.code}
                </button>
              ))}
            </div>
          </form>
        )}
      </div>

      {/* Price Breakdown */}
      <dl className="mt-6 space-y-3 border-t border-zinc-200 pt-5 text-sm dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">
            Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.subtotal)}
          </dd>
        </div>

        {totals.productSavings > 0 ? (
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <dt>Catalog Savings</dt>
            <dd className="font-medium tabular-nums">-{formatCurrency(totals.productSavings)}</dd>
          </div>
        ) : null}

        {totals.couponDiscount > 0 ? (
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <dt>Promo ({appliedCoupon?.code})</dt>
            <dd className="font-medium tabular-nums">-{formatCurrency(totals.couponDiscount)}</dd>
          </div>
        ) : null}

        <div className="flex items-center justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">Shipping</dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {totals.shippingCost === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400">Free</span>
            ) : (
              formatCurrency(totals.shippingCost)
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">Estimated Tax (8%)</dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.tax)}
          </dd>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-base font-bold dark:border-zinc-800">
          <dt className="text-zinc-950 dark:text-zinc-50">Grand Total</dt>
          <dd className="tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.grandTotal)}
          </dd>
        </div>
      </dl>

      {showCheckoutButton ? (
        <div className="mt-6 space-y-3">
          <Link
            to="/checkout"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            to="/products"
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-zinc-200 bg-white px-6 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Continue Shopping
          </Link>
        </div>
      ) : null}

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-zinc-400">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Demo checkout · LocalStorage persisted</span>
      </p>
    </div>
  );
}
