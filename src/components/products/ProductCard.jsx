import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { addToCart } from '../../store/slices/cartSlice';
import { calculateDiscountedPrice, formatCurrency } from '../../utils/currency';
import RatingStars from '../common/RatingStars';
import SmartImage from '../common/SmartImage';
import WishlistButton from '../common/WishlistButton';

export default function ProductCard({ product, layout = 'grid' }) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const effectivePrice = calculateDiscountedPrice(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const activeColor = product.colors?.[selectedColorIdx] || product.colors?.[0];

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    dispatch(
      addToCart({
        product,
        color: activeColor,
        size: product.sizes?.[0] || 'One Size',
        quantity: 1,
      })
    );
    showToast({
      title: 'Added to bag',
      description: `${product.name} (${activeColor?.name || 'Standard'})`,
      type: 'success',
      action: { label: 'View Cart', to: '/cart' },
    });
  };

  if (layout === 'list') {
    return (
      <article className="group flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:flex-row">
        <Link
          to={`/products/${product.id}`}
          className="relative block shrink-0 overflow-hidden rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 sm:w-52"
        >
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="aspect-square w-full"
            className="h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {product.discount > 0 ? (
              <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-white dark:text-zinc-950">
                -{product.discount}%
              </span>
            ) : null}
            {isOutOfStock ? (
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Sold Out
              </span>
            ) : null}
          </div>
          <div className="absolute top-2.5 right-2.5">
            <WishlistButton product={product} />
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-4 py-1">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                {product.brand} · {product.category}
              </span>
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
            </div>
            <Link to={`/products/${product.id}`} className="mt-1.5 block">
              <h3 className="text-lg font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatCurrency(effectivePrice)}
              </span>
              {product.discount > 0 ? (
                <span className="text-sm tabular-nums text-zinc-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="relative m-2.5 overflow-hidden rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50">
        <Link to={`/products/${product.id}`} className="block aspect-square w-full">
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="h-full w-full"
            className="h-full w-full object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.discount > 0 ? (
            <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 text-[11px] font-semibold tracking-tight text-white dark:bg-white dark:text-zinc-950">
              -{product.discount}%
            </span>
          ) : null}
          {product.isNew && !isOutOfStock ? (
            <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              New
            </span>
          ) : null}
          {isOutOfStock ? (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-950">
              Only {product.stock} left
            </span>
          ) : null}
        </div>

        <div className="absolute top-2.5 right-2.5">
          <WishlistButton product={product} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between px-4 pt-1 pb-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              {product.brand}
            </span>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
          </div>

          <Link to={`/products/${product.id}`} className="mt-1.5 block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
            {product.tagline}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {product.colors && product.colors.length > 0 ? (
            <div className="flex items-center gap-1.5" aria-label="Available colors">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedColorIdx(idx);
                  }}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={selectedColorIdx === idx}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    selectedColorIdx === idx
                      ? 'scale-110 ring-2 ring-zinc-950 ring-offset-1 dark:ring-white dark:ring-offset-zinc-900'
                      : 'border-zinc-300 hover:scale-110 dark:border-zinc-600'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              <span className="ml-1 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {activeColor?.name}
              </span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatCurrency(effectivePrice)}
              </span>
              {product.discount > 0 ? (
                <span className="text-xs tabular-nums text-zinc-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label={`Add ${product.name} to cart`}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-3.5 text-xs font-semibold text-white transition-all hover:bg-zinc-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isOutOfStock ? 'Sold Out' : 'Add'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
