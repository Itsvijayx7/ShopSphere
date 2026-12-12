import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { setCartDrawerOpen } from '../../store/slices/cartSlice';
import { calculateCartTotals, formatCurrency } from '../../utils/currency';
import EmptyState from '../common/EmptyState';
import CartItem from './CartItem';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const { items, appliedCoupon, shippingMethod, drawerOpen } = useSelector(
    (state) => state.cart
  );
  const totals = calculateCartTotals({ items, appliedCoupon, shippingMethod });

  const closeDrawer = useCallback(() => dispatch(setCartDrawerOpen(false)), [dispatch]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag drawer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-zinc-950/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-zinc-950 dark:text-zinc-50" aria-hidden="true" />
                <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                  Your Bag ({totals.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Your bag is empty"
                  description="Explore our curated electronics, apparel, home pieces, and beauty essentials."
                  actionLabel="Browse Products"
                  actionTo="/products"
                  className="py-12"
                />
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <CartItem key={item.variantKey} item={item} compact />
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
                  <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Shipping, promo discounts, and tax calculated at checkout.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
