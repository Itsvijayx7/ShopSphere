import { ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import EmptyState from '../components/common/EmptyState';
import ProductGrid from '../components/products/ProductGrid';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAllProducts } from '../services/productService';
import { clearCart } from '../store/slices/cartSlice';

export default function CartPage() {
  useDocumentTitle('Shopping Bag', 'Review your items, apply promo codes, and proceed to checkout.');

  const dispatch = useDispatch();
  const { showToast } = useToast();
  const items = useSelector((state) => state.cart.items);
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  const recommended = useMemo(
    () => getAllProducts().filter((p) => p.featured || p.bestSeller).slice(0, 4),
    []
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Checkout Preparation
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Shopping Bag ({totalQty})
          </h1>
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              dispatch(clearCart());
              showToast({ title: 'Shopping bag cleared', type: 'info' });
            }}
            className="inline-flex h-10 items-center gap-1.5 self-start rounded-full border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Bag</span>
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 space-y-16">
          <EmptyState
            icon={ShoppingBag}
            title="Your shopping bag is empty"
            description="Looks like you haven't added anything yet. Explore our latest hardware, wardrobe essentials, and living pieces."
            actionLabel="Start Shopping"
            actionTo="/products"
          />

          <section aria-labelledby="empty-cart-recs">
            <h2 id="empty-cart-recs" className="text-xl font-bold text-zinc-950 dark:text-white">
              Popular Curated Picks
            </h2>
            <div className="mt-6">
              <ProductGrid products={recommended} />
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <CartItem key={item.variantKey} item={item} />
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <CartSummary showCheckoutButton />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
