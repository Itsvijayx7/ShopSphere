import { RotateCcw, Star } from 'lucide-react';

const PRICE_PRESETS = [
  { label: 'Under $100', min: 0, max: 100 },
  { label: '$100 – $300', min: 100, max: 300 },
  { label: '$300 – $700', min: 300, max: 700 },
  { label: '$700+', min: 700, max: 2500 },
];

const RATING_OPTIONS = [
  { value: 0, label: 'All ratings' },
  { value: 4.5, label: '4.5 & up' },
  { value: 4.0, label: '4.0 & up' },
  { value: 3.5, label: '3.5 & up' },
];

export default function ProductFilters({
  categories = [],
  brands = [],
  selectedCategories = [],
  selectedBrands = [],
  minPrice,
  maxPrice,
  priceBounds = { min: 0, max: 2000 },
  minRating = 0,
  inStockOnly = false,
  onToggleCategory,
  onToggleBrand,
  onPriceChange,
  onRatingChange,
  onToggleInStock,
  onClearAll,
  activeFilterCount = 0,
}) {
  return (
    <aside aria-label="Product filters" className="space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <h2 className="text-sm font-semibold tracking-wide text-zinc-950 uppercase dark:text-zinc-50">
          Filters
          {activeFilterCount > 0 ? (
            <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1.5 text-[11px] font-semibold text-white dark:bg-white dark:text-zinc-950">
              {activeFilterCount}
            </span>
          ) : null}
        </h2>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        ) : null}
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Category
        </h3>
        <div className="mt-3 space-y-2">
          {categories.map((cat) => {
            const checked = selectedCategories.includes(cat.slug);
            return (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.slug)}
                    className="h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
                  />
                  <span className="text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                </span>
                <span className="text-xs tabular-nums text-zinc-400">{cat.count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Filter */}
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Price Range
        </h3>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Min ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              max={maxPrice}
              value={minPrice}
              onChange={(e) => onPriceChange(Number(e.target.value) || 0, maxPrice)}
              className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm tabular-nums text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Max ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={minPrice}
              max={priceBounds.max * 2}
              value={maxPrice}
              onChange={(e) => onPriceChange(minPrice, Number(e.target.value) || priceBounds.max)}
              className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm tabular-nums text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isActive = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  isActive
                    ? onPriceChange(priceBounds.min, priceBounds.max)
                    : onPriceChange(preset.min, preset.max)
                }
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Filter */}
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Brand
        </h3>
        <div className="mt-3 max-h-52 space-y-1.5 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const checked = selectedBrands.includes(brand.name);
            return (
              <label
                key={brand.name}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleBrand(brand.name)}
                    className="h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
                  />
                  <span className="text-zinc-800 dark:text-zinc-200">{brand.name}</span>
                </span>
                <span className="text-xs tabular-nums text-zinc-400">{brand.count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Minimum Rating
        </h3>
        <div className="mt-3 space-y-1.5">
          {RATING_OPTIONS.map((option) => {
            const isSelected = minRating === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onRatingChange(option.value)}
                aria-pressed={isSelected}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  isSelected
                    ? 'bg-zinc-950 font-medium text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/60'
                }`}
              >
                <span className="flex items-center gap-2">
                  {option.value > 0 ? (
                    <Star
                      className={`h-3.5 w-3.5 ${
                        isSelected ? 'fill-amber-400 text-amber-400' : 'fill-amber-400 text-amber-400'
                      }`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{option.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            In-stock only
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onToggleInStock(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
          />
        </label>
      </div>
    </aside>
  );
}
