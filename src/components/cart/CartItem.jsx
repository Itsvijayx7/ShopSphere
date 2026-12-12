import { Heart, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { removeFromCart, updateQuantity } from '../../store/slices/cartSlice';
import { addToWishlist } from '../../store/slices/wishlistSlice';
import { formatCurrency } from '../../utils/currency';
import QuantitySelector from '../common/QuantitySelector';
import SmartImage from '../common/SmartImage';

export default function CartItem({ item, compact = false }) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const isWishlisted = useSelector((state) =>
    state.wishlist.items.includes(item.productId)
  );

  const lineTotal = item.price * item.quantity;

  const handleRemove = () => {
    dispatch(removeFromCart(item.variantKey));
    showToast({
      title: 'Removed from bag',
      description: item.name,
      type: 'info',
    });
  };

  const handleMoveToWishlist = () => {
    if (!isWishlisted) {
      dispatch(addToWishlist(item.productId));
    }
    dispatch(removeFromCart(item.variantKey));
    showToast({
      title: 'Moved to wishlist',
      description: item.name,
      type: 'success',
    });
  };

  return (
    <div
      className={`flex gap-4 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      }`}
    >
      <Link
        to={`/products/${item.productId}`}
        className={`shrink-0 overflow-hidden rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 ${
          compact ? 'h-20 w-20' : 'h-24 w-24 sm:h-28 sm:w-28'
        }`}
      >
        <SmartImage
          src={item.image}
          alt={item.name}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-contain p-2.5"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              {item.brand}
            </p>
            <Link
              to={`/products/${item.productId}`}
              className="mt-0.5 block truncate text-sm font-semibold text-zinc-950 hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400"
            >
              {item.name}
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              {item.color ? (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-full border border-zinc-300 dark:border-zinc-600"
                    style={{ backgroundColor: item.color.hex }}
                    aria-hidden="true"
                  />
                  <span>{item.color.name}</span>
                </span>
              ) : null}
              {item.size && item.size !== 'One Size' ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{item.size}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              {formatCurrency(lineTotal)}
            </p>
            {item.quantity > 1 ? (
              <p className="text-[11px] tabular-nums text-zinc-400">
                {formatCurrency(item.price)} each
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <QuantitySelector
            size="sm"
            quantity={item.quantity}
            max={item.maxStock || 99}
            onChange={(nextQty) =>
              dispatch(updateQuantity({ variantKey: item.variantKey, quantity: nextQty }))
            }
          />

          <div className="flex items-center gap-2">
            {!compact ? (
              <button
                type="button"
                onClick={handleMoveToWishlist}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Save for later</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleRemove}
              aria-label={`Remove ${item.name} from cart`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
