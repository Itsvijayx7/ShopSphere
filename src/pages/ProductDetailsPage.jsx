import {
  Check,
  ChevronRight,
  PackageX,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import QuantitySelector from '../components/common/QuantitySelector';
import RatingStars from '../components/common/RatingStars';
import WishlistButton from '../components/common/WishlistButton';
import ProductGallery from '../components/products/ProductGallery';
import ProductGrid from '../components/products/ProductGrid';
import ProductReviews from '../components/products/ProductReviews';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getProductById, getRelatedProducts } from '../services/productService';
import { addToCart } from '../store/slices/cartSlice';
import {
  calculateDiscountedPrice,
  calculateSavings,
  formatCurrency,
} from '../utils/currency';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const product = useMemo(() => getProductById(id), [id]);
  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(product, 4) : []),
    [product]
  );

  useDocumentTitle(product ? product.name : 'Product Not Found', product?.tagline);

  const [prevProductId, setPrevProductId] = useState(product?.id || null);
  const [selectedColor, setSelectedColor] = useState(
    () => product?.colors?.[0] || { name: 'Standard', hex: '#18181B' }
  );
  const [selectedSize, setSelectedSize] = useState(
    () => product?.sizes?.[0] || 'One Size'
  );
  const [quantity, setQuantity] = useState(1);

  if (product && prevProductId !== product.id) {
    setPrevProductId(product.id);
    setSelectedColor(product.colors?.[0] || { name: 'Standard', hex: '#18181B' });
    setSelectedSize(product.sizes?.[0] || 'One Size');
    setQuantity(1);
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={PackageX}
          title="Product not found"
          description="This item may have been moved or is no longer listed in our current drop."
          actionLabel="Explore Full Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  const effectivePrice = calculateDiscountedPrice(product.price, product.discount);
  const savings = calculateSavings(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(
      addToCart({
        product,
        color: selectedColor,
        size: selectedSize,
        quantity,
      })
    );
    showToast({
      title: 'Added to bag',
      description: `${quantity} × ${product.name}`,
      type: 'success',
      action: { label: 'View Cart', to: '/cart' },
    });
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    dispatch(
      addToCart({
        product,
        color: selectedColor,
        size: selectedSize,
        quantity,
      })
    );
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
        <Link to="/" className="hover:text-zinc-950 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/products" className="hover:text-zinc-950 dark:hover:text-white">
          Products
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-zinc-950 dark:hover:text-white"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-zinc-950 dark:text-zinc-100">
          {product.name}
        </span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold tracking-wider text-zinc-700 uppercase dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              {product.brand}
            </span>

            {isOutOfStock ? (
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                Low Stock · Only {product.stock} left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Check className="h-3 w-3" aria-hidden="true" />
                In Stock ({product.stock} ready to ship)
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
            {product.name}
          </h1>

          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            {product.tagline}
          </p>

          <div className="mt-4 flex items-center gap-4">
            <a href="#reviews" className="hover:opacity-80">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="lg" />
            </a>
            <a
              href="#reviews"
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Read reviews
            </a>
          </div>

          {/* Pricing */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-zinc-200 py-5 dark:border-zinc-800">
            <span className="text-3xl font-bold tabular-nums text-zinc-950 dark:text-white">
              {formatCurrency(effectivePrice)}
            </span>
            {product.discount > 0 ? (
              <>
                <span className="text-lg tabular-nums text-zinc-400 line-through">
                  {formatCurrency(product.price)}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  Save {product.discount}% ({formatCurrency(savings)})
                </span>
              </>
            ) : null}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {product.description}
          </p>

          {/* Color Selector */}
          {product.colors && product.colors.length > 0 ? (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Color
                </span>
                <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {selectedColor?.name}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor?.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Select ${color.name}`}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-zinc-300/80 dark:border-zinc-600"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Size / Capacity Selector */}
          {product.sizes && product.sizes.length > 0 ? (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Option / Size
                </span>
                <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {selectedSize}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <QuantitySelector
                quantity={quantity}
                onChange={setQuantity}
                min={1}
                max={Math.max(1, product.stock)}
                disabled={isOutOfStock}
              />

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-all hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>{isOutOfStock ? 'Currently Sold Out' : 'Add to Bag'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>Express Checkout</span>
              </button>

              <WishlistButton product={product} variant="full" />
            </div>
          </div>

          {/* Guarantees */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
              <Truck className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" aria-hidden="true" />
              <span>Free shipping $150+</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" aria-hidden="true" />
              <span>2-Year Care Plan</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
              <RotateCcw className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" aria-hidden="true" />
              <span>30-Day Easy Returns</span>
            </div>
          </div>

          {/* Specifications */}
          {product.specifications && product.specifications.length > 0 ? (
            <div className="mt-8">
              <h2 className="text-sm font-bold tracking-wide text-zinc-950 uppercase dark:text-zinc-50">
                Specifications
              </h2>
              <dl className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 gap-1 px-4 py-3 text-sm sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="font-medium text-zinc-500 dark:text-zinc-400">
                      {spec.label}
                    </dt>
                    <dd className="font-medium text-zinc-950 sm:col-span-2 dark:text-zinc-100">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <ProductReviews product={product} />
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section
          aria-labelledby="related-heading"
          className="mt-16 border-t border-zinc-200 pt-14 dark:border-zinc-800"
        >
          <div className="flex items-center justify-between">
            <h2 id="related-heading" className="text-2xl font-bold text-zinc-950 dark:text-white">
              You Might Also Like
            </h2>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              More in {product.category}
            </Link>
          </div>
          <div className="mt-7">
            <ProductGrid products={relatedProducts} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
