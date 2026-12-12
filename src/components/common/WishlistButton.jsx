import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useToast } from '../../hooks/useToast';
import { toggleWishlist } from '../../store/slices/wishlistSlice';

export default function WishlistButton({
  product,
  variant = 'icon',
  className = '',
}) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const isWishlisted = useSelector((state) =>
    state.wishlist.items.includes(product?.id)
  );

  if (!product) return null;

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product.id));
    showToast({
      title: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
      description: product.name,
      type: isWishlisted ? 'info' : 'success',
    });
  };

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isWishlisted}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
          isWishlisted
            ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400'
            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800'
        } ${className}`}
      >
        <Heart
          className={`h-4 w-4 transition-transform ${
            isWishlisted ? 'scale-110 fill-rose-500 text-rose-500' : ''
          }`}
          aria-hidden="true"
        />
        <span>{isWishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={isWishlisted}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200/80 bg-white/90 text-zinc-700 shadow-xs backdrop-blur-md transition-all hover:scale-105 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:bg-zinc-900 ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-colors ${
          isWishlisted ? 'fill-rose-500 text-rose-500' : ''
        }`}
        aria-hidden="true"
      />
    </button>
  );
}
