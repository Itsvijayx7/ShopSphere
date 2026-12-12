import { Check, Tag, X } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useToast } from '../../hooks/useToast';
import { DEMO_COUPONS, validateCouponCode } from '../../data/coupons';
import { applyCoupon, removeCoupon } from '../../store/slices/cartSlice';
import { calculateCartTotals, formatCurrency } from '../../utils/currency';
import SmartImage from '../common/SmartImage';

export default function OrderSummary() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { items, appliedCoupon, shippingMethod } = useSelector((state) => state.cart);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const totals = calculateCartTotals({ items, appliedCoupon, shippingMethod });

  const handleApply = (e) => {
    e.preventDefault();
    const res = validateCouponCode(code, totals.subtotal);
    if (!res.valid) {
      setError(res.error);
      return;
    }
    setError('');
    dispatch(applyCoupon(res.coupon));
    setCode('');
    showToast({
      title: `Coupon ${res.coupon.code} applied`,
      description: res.coupon.label,
      type: 'success',
    });
  };

  return (
    <aside className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
          Order Summary
        </h2>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.variantKey} className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 rounded-xl border border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
              <SmartImage
                src={item.image}
                alt={item.name}
                wrapperClassName="h-full w-full rounded-xl"
                className="h-full w-full object-contain p-1.5"
              />
              <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1 text-[10px] font-bold text-white dark:bg-white dark:text-zinc-950">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-50">
                {item.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {item.color?.name}
                {item.size && item.size !== 'One Size' ? ` · ${item.size}` : ''}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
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
              aria-label="Remove promo code"
              className="rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError('');
                  }}
                  aria-label="Promo code"
                  placeholder="Promo code (WELCOME15)"
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-9 text-xs uppercase text-zinc-950 placeholder:normal-case placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
              <button
                type="submit"
                className="h-10 shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                Apply
              </button>
            </div>
            {error ? (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {error}
              </p>
            ) : null}
            <p className="text-[11px] text-zinc-400">
              Demo codes: {DEMO_COUPONS.map((c) => c.code).join(', ')}
            </p>
          </form>
        )}
      </div>

      <dl className="mt-5 space-y-2.5 border-t border-zinc-200 pt-5 text-sm dark:border-zinc-800">
        <div className="flex justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.subtotal)}
          </dd>
        </div>

        {totals.couponDiscount > 0 ? (
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <dt>Promo Discount</dt>
            <dd className="font-medium tabular-nums">-{formatCurrency(totals.couponDiscount)}</dd>
          </div>
        ) : null}

        <div className="flex justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">
            Shipping ({totals.selectedShipping.label})
          </dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {totals.shippingCost === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400">Free</span>
            ) : (
              formatCurrency(totals.shippingCost)
            )}
          </dd>
        </div>

        <div className="flex justify-between">
          <dt className="text-zinc-600 dark:text-zinc-400">Estimated Tax (8%)</dt>
          <dd className="font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.tax)}
          </dd>
        </div>

        <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold dark:border-zinc-800">
          <dt className="text-zinc-950 dark:text-zinc-50">Total</dt>
          <dd className="tabular-nums text-zinc-950 dark:text-zinc-50">
            {formatCurrency(totals.grandTotal)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
