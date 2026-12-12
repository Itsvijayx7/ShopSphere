import { ArrowRight, Award, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import NewsletterForm from '../components/common/NewsletterForm';
import RatingStars from '../components/common/RatingStars';
import SmartImage from '../components/common/SmartImage';
import HeroSection from '../components/layout/HeroSection';
import CategoryCard from '../components/products/CategoryCard';
import ProductGrid from '../components/products/ProductGrid';
import { TESTIMONIALS } from '../data/testimonials';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAllProducts, getCategoriesWithCounts } from '../services/productService';

const TRENDING_TABS = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Beauty'];

export default function HomePage() {
  useDocumentTitle(
    'ShopSphere — Curated Modern Goods & Lifestyle Essentials',
    'Shop curated electronics, minimalist fashion, design-forward accessories, home living, sports gear, and clean beauty essentials.'
  );

  const [activeTrendingTab, setActiveTrendingTab] = useState('All');
  const allProducts = useMemo(() => getAllProducts(), []);
  const categories = useMemo(() => getCategoriesWithCounts(), []);

  const featuredProducts = useMemo(
    () => allProducts.filter((p) => p.featured).slice(0, 4),
    [allProducts]
  );

  const trendingProducts = useMemo(() => {
    if (activeTrendingTab === 'All') {
      return allProducts.filter((p) => p.trending || p.isNew).slice(0, 4);
    }
    return allProducts.filter((p) => p.category === activeTrendingTab).slice(0, 4);
  }, [allProducts, activeTrendingTab]);

  const bestSellers = useMemo(
    () => allProducts.filter((p) => p.bestSeller).slice(0, 4),
    [allProducts]
  );

  return (
    <div>
      <HeroSection />

      {/* Shop by Category */}
      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
              Departments
            </p>
            <h2
              id="categories-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
            >
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-blue-600 dark:text-zinc-200 dark:hover:text-blue-400"
          >
            <span>Explore full catalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section aria-labelledby="featured-heading" className="border-t border-zinc-200/80 bg-zinc-50/50 py-16 dark:border-zinc-800/80 dark:bg-zinc-900/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Editor&apos;s Selection</span>
              </p>
              <h2
                id="featured-heading"
                className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
              >
                Featured Essentials
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-blue-600 dark:text-zinc-200 dark:hover:text-blue-400"
            >
              <span>View all featured</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <ProductGrid products={featuredProducts} />
          </div>
        </div>
      </section>

      {/* Promotional Banners */}
      <section aria-label="Editorial promotions" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Link
            to="/products?category=Home%20%26%20Living"
            className="group relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-900 text-white dark:border-zinc-800"
          >
            <SmartImage
              src="https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1000&q=80"
              alt="Minimalist linen sofa in sunlit studio living space"
              wrapperClassName="aspect-[16/10] w-full"
              className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-8">
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                Up to 15% Off Living
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Quiet Architecture for Home
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-zinc-200">
                Solid cherry joinery, sculpted bouclé seating, and warm 2700K studio lighting.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                <span>Shop Home &amp; Living</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link
            to="/products?category=Accessories"
            className="group relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-900 text-white dark:border-zinc-800"
          >
            <SmartImage
              src="https://images.unsplash.com/photo-1523260578934-e9318da58c8d?auto=format&fit=crop&w=1000&q=80"
              alt="Minimalist commuter backpack and everyday leather carry"
              wrapperClassName="aspect-[16/10] w-full"
              className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-8">
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                New Season Carry
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Mechanical Time &amp; Carry
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-zinc-200">
                Brushed steel horology, polarized acetate eyewear, and full-grain everyday totes.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                <span>Explore Accessories</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Trending Now */}
      <section aria-labelledby="trending-heading" className="border-t border-zinc-200/80 py-16 dark:border-zinc-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <TrendingUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>In High Demand</span>
              </p>
              <h2
                id="trending-heading"
                className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
              >
                Trending Now
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter trending products">
              {TRENDING_TABS.map((tab) => {
                const active = activeTrendingTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTrendingTab(tab)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <ProductGrid products={trendingProducts} />
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section aria-labelledby="bestsellers-heading" className="border-t border-zinc-200/80 bg-zinc-50/60 py-16 dark:border-zinc-800/80 dark:bg-zinc-900/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Award className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>Most Loved</span>
              </p>
              <h2
                id="bestsellers-heading"
                className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
              >
                Community Best Sellers
              </h2>
            </div>
            <Link
              to="/products?sort=popularity"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-blue-600 dark:text-zinc-200 dark:hover:text-blue-400"
            >
              <span>Shop all best sellers</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <ProductGrid products={bestSellers} />
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section aria-labelledby="testimonials-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
            Verified Impressions
          </p>
          <h2
            id="testimonials-heading"
            className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
          >
            Trusted by design-minded buyers
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div>
                <RatingStars rating={item.rating} showNumeric={false} />
                <p className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {item.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {item.role} · {item.location}
                </p>
                <p className="mt-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                  Purchased: {item.product}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter Dispatch */}
      <section aria-labelledby="newsletter-heading" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-12 sm:px-12 sm:py-16 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
                Weekly Dispatch
              </p>
              <h2
                id="newsletter-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
              >
                Receive early access &amp; 15% off your first order
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Curated hardware releases, seasonal lookbooks, and subscriber-only restock alerts.
                Zero spam—unsubscribe in one click.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
