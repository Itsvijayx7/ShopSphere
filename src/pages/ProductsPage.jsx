import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';
import ProductFilters from '../components/products/ProductFilters';
import ProductGrid from '../components/products/ProductGrid';
import SortDropdown from '../components/products/SortDropdown';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  getAllBrands,
  getAllProducts,
  getCategoriesWithCounts,
  getPriceBounds,
} from '../services/productService';
import { filterAndSortProducts, paginateItems } from '../utils/filters';

const PAGE_SIZE = 12;

export default function ProductsPage() {
  useDocumentTitle(
    'Shop Catalog',
    'Browse 36+ curated products across Electronics, Fashion, Accessories, Home & Living, Sports, and Beauty.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const [layout, setLayout] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allProducts = useMemo(() => getAllProducts(), []);
  const categories = useMemo(() => getCategoriesWithCounts(), []);
  const brands = useMemo(() => getAllBrands(), []);
  const priceBounds = useMemo(() => getPriceBounds(), []);

  const search = searchParams.get('search') || '';
  const selectedCategories = useMemo(
    () => (searchParams.get('category') ? searchParams.get('category').split(',').filter(Boolean) : []),
    [searchParams]
  );
  const selectedBrands = useMemo(
    () => (searchParams.get('brand') ? searchParams.get('brand').split(',').filter(Boolean) : []),
    [searchParams]
  );
  const minPrice = Number(searchParams.get('minPrice') ?? priceBounds.min);
  const maxPrice = Number(searchParams.get('maxPrice') ?? priceBounds.max);
  const minRating = Number(searchParams.get('rating') ?? 0);
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortBy = searchParams.get('sort') || 'featured';
  const currentPage = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParams = (mutator, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handleToggleCategory = (slug) => {
    updateParams((next) => {
      const exists = selectedCategories.includes(slug);
      const updated = exists
        ? selectedCategories.filter((c) => c !== slug)
        : [...selectedCategories, slug];
      if (updated.length > 0) next.set('category', updated.join(','));
      else next.delete('category');
    });
  };

  const handleToggleBrand = (brandName) => {
    updateParams((next) => {
      const exists = selectedBrands.includes(brandName);
      const updated = exists
        ? selectedBrands.filter((b) => b !== brandName)
        : [...selectedBrands, brandName];
      if (updated.length > 0) next.set('brand', updated.join(','));
      else next.delete('brand');
    });
  };

  const handlePriceChange = (nextMin, nextMax) => {
    updateParams((next) => {
      if (nextMin > priceBounds.min) next.set('minPrice', String(nextMin));
      else next.delete('minPrice');
      if (nextMax < priceBounds.max) next.set('maxPrice', String(nextMax));
      else next.delete('maxPrice');
    });
  };

  const handleRatingChange = (rating) => {
    updateParams((next) => {
      if (rating > 0) next.set('rating', String(rating));
      else next.delete('rating');
    });
  };

  const handleToggleInStock = (checked) => {
    updateParams((next) => {
      if (checked) next.set('inStock', 'true');
      else next.delete('inStock');
    });
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(allProducts, {
        search,
        categories: selectedCategories,
        brands: selectedBrands,
        minPrice,
        maxPrice,
        minRating,
        inStockOnly,
        sortBy,
      }),
    [
      allProducts,
      search,
      selectedCategories,
      selectedBrands,
      minPrice,
      maxPrice,
      minRating,
      inStockOnly,
      sortBy,
    ]
  );

  const paginated = useMemo(
    () => paginateItems(filteredProducts, currentPage, PAGE_SIZE),
    [filteredProducts, currentPage]
  );

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (minPrice > priceBounds.min || maxPrice < priceBounds.max ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const filterProps = {
    categories,
    brands,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    priceBounds,
    minRating,
    inStockOnly,
    onToggleCategory: handleToggleCategory,
    onToggleBrand: handleToggleBrand,
    onPriceChange: handlePriceChange,
    onRatingChange: handleRatingChange,
    onToggleInStock: handleToggleInStock,
    onClearAll: handleClearAll,
    activeFilterCount,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
          Curated Collection
        </p>
        <div className="mt-1 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              {selectedCategories.length === 1 ? selectedCategories[0] : 'All Products'}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
              Showing {paginated.startIndex}–{paginated.endIndex} of {paginated.totalItems} results
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-full sm:w-64">
              <SearchBar
                initialValue={search}
                showSuggestions={false}
                placeholder="Filter by keyword..."
                onSubmitSearch={(val) =>
                  updateParams((next) => {
                    if (val.trim()) next.set('search', val.trim());
                    else next.delete('search');
                  })
                }
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 lg:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1.5 text-[11px] font-bold text-white dark:bg-white dark:text-zinc-950">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <SortDropdown
              value={sortBy}
              onChange={(val) =>
                updateParams((next) => {
                  next.set('sort', val);
                })
              }
            />

            <div className="hidden items-center rounded-full border border-zinc-200 bg-white p-1 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setLayout('grid')}
                aria-label="Grid view"
                aria-pressed={layout === 'grid'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  layout === 'grid'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('list')}
                aria-label="List view"
                aria-pressed={layout === 'list'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  layout === 'list'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {search.trim() ? (
              <button
                type="button"
                onClick={() => updateParams((next) => next.delete('search'))}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>Search: &ldquo;{search}&rdquo;</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}

            {selectedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleToggleCategory(cat)}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>{cat}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}

            {selectedBrands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => handleToggleBrand(brand)}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>Brand: {brand}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}

            {(minPrice > priceBounds.min || maxPrice < priceBounds.max) ? (
              <button
                type="button"
                onClick={() => handlePriceChange(priceBounds.min, priceBounds.max)}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>
                  ${minPrice} – ${maxPrice}
                </span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}

            {minRating > 0 ? (
              <button
                type="button"
                onClick={() => handleRatingChange(0)}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>{minRating}+ Stars</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}

            {inStockOnly ? (
              <button
                type="button"
                onClick={() => handleToggleInStock(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span>In Stock Only</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleClearAll}
              className="ml-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Clear all filters
            </button>
          </div>
        ) : null}
      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <ProductFilters {...filterProps} />
          </div>
        </div>

        <div className="lg:col-span-9">
          <ProductGrid
            products={paginated.items}
            layout={layout}
            onClearFilters={handleClearAll}
            columnsClass="grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          />

          {/* Pagination */}
          {paginated.totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-2 border-t border-zinc-200 pt-8 dark:border-zinc-800"
            >
              <button
                type="button"
                disabled={paginated.page <= 1}
                onClick={() =>
                  updateParams((next) => next.set('page', String(paginated.page - 1)), false)
                }
                aria-label="Previous page"
                className="inline-flex h-10 items-center gap-1 rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: paginated.totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const active = pageNum === paginated.page;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() =>
                        updateParams((next) => next.set('page', String(pageNum)), false)
                      }
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                          : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={paginated.page >= paginated.totalPages}
                onClick={() =>
                  updateParams((next) => next.set('page', String(paginated.page + 1)), false)
                }
                aria-label="Next page"
                className="inline-flex h-10 items-center gap-1 rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen ? (
          <div
            className="fixed inset-0 z-50 flex justify-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-full max-w-xs flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
                <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                  Filter Catalog
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <ProductFilters {...filterProps} />
              </div>
              <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="h-11 w-full rounded-full bg-zinc-950 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
                >
                  Show {paginated.totalItems} Results
                </button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
