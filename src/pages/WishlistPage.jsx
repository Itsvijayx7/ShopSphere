import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import RatingStars from '../components/common/RatingStars';
import SmartImage from '../components/common/SmartImage';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAllProducts } from '../services/productService';
import { addToCart } from '../store/slices/cartSlice';
import { clearWishlist, removeFromWishlist } from '../store/slices/wishlistSlice';
import { calculateDiscountedPrice, formatCurrency } from '../utils/currency';

export default function WishlistPage() {
  useDocumentTitle('Saved Wishlist', 'Review and organize your saved ShopSphere essentials.');

  const dispatch = useDispatch();
  const { showToast } = useToast();
  const wishlistIds = useSelector((state) => state.wishlist.items);

  const savedProducts = useMemo(() => {
    const map = new Map(getAllProducts().map((p) => [p.id, p]));
    return wishlistIds.map((id) => map.get(id)).filter(Boolean);
  }, [wishlistIds]);

  const handleMoveToCart = (product) => {
    if (product.stock <= 0) return;
    dispatch(
      addToCart({
        product,
        color: product.colors?.[0],
        size: product.sizes?.[0] || 'One Size',
        quantity: 1,
      })
    );
    dispatch(removeFromWishlist(product.id));
    showToast({
      title: 'Moved to bag',
      description: product.name,
      type: 'success',
      action: { label: 'View Cart', to: '/cart' },
    });
  };

  const handleMoveAllToCart = () => {
    const inStock = savedProducts.filter((p) => p.stock > 0);
    if (inStock.length === 0) return;
    for (const product of inStock) {
      dispatch(
        addToCart({
          product,
          color: product.colors?.[0],
          size: product.sizes?.[0] || 'One Size',
          quantity: 1,
        })
      );
      dispatch(removeFromWishlist(product.id));
    }
    showToast({
      title: `${inStock.length} items added to bag`,
      type: 'success',
      action: { label: 'View Cart', to: '/cart' },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Saved Collection
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Wishlist ({savedProducts.length})
          </h1>
        </div>

        {savedProducts.length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Move Available to Bag</span>
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(clearWishlist());
                showToast({ title: 'Wishlist cleared', type: 'info' });
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {savedProducts.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save favorites for later comparison or instant checkout."
            actionLabel="Explore Catalog"
            actionTo="/products"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((product) => {
              const effectivePrice = calculateDiscountedPrice(product.price, product.discount);
              const outOfStock = product.stock <= 0;
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <Link
                    to={`/products/${product.id}`}
                    className="relative m-2.5 block overflow-hidden rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50"
                  >
                    <SmartImage
                      src={product.images[0]}
                      alt={product.name}
                      wrapperClassName="aspect-square w-full"
                      className="h-full w-full object-contain p-5 transition-transform duration-300 hover:scale-105"
                    />
                    {outOfStock ? (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Out of Stock
                      </span>
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between px-4 pt-1 pb-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                          {product.brand}
                        </span>
                        <RatingStars rating={product.rating} />
                      </div>
                      <Link to={`/products/${product.id}`} className="mt-1.5 block">
                        <h2 className="line-clamp-2 text-sm font-semibold text-zinc-950 hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400">
                          {product.name}
                        </h2>
                      </Link>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                          {formatCurrency(effectivePrice)}
                        </span>
                        {product.discount > 0 ? (
                          <span className="text-xs tabular-nums text-zinc-400 line-through">
                            {formatCurrency(product.price)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleMoveToCart(product)}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{outOfStock ? 'Sold Out' : 'Move to Bag'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          dispatch(removeFromWishlist(product.id));
                          showToast({
                            title: 'Removed from wishlist',
                            description: product.name,
                            type: 'info',
                          });
                        }}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
