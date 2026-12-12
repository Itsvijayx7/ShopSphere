import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { getAllProducts } from '../../services/productService';
import { calculateDiscountedPrice, formatCurrency } from '../../utils/currency';
import SmartImage from './SmartImage';

export default function SearchBar({
  initialValue = '',
  placeholder = 'Search products, brands, categories...',
  onSubmitSearch,
  showSuggestions = true,
  className = '',
}) {
  const [query, setQuery] = useState(initialValue);
  const [prevInitial, setPrevInitial] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);

  if (prevInitial !== initialValue) {
    setPrevInitial(initialValue);
    setQuery(initialValue);
  }
  const debouncedQuery = useDebounce(query, 180);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    if (!showSuggestions) return [];
    const term = debouncedQuery.trim().toLowerCase();
    if (term.length < 2) return [];
    const all = getAllProducts();
    return all
      .filter((item) =>
        `${item.name} ${item.brand} ${item.category} ${(item.tags || []).join(' ')}`
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 5);
  }, [debouncedQuery, showSuggestions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsOpen(false);
    if (onSubmitSearch) {
      onSubmitSearch(trimmed);
    } else {
      navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
    }
  };

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
    if (onSubmitSearch) {
      onSubmitSearch('');
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" aria-label="Product search">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              setIsOpen(true);
              if (onSubmitSearch) {
                onSubmitSearch(next);
              }
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsOpen(false);
            }}
            placeholder={placeholder}
            aria-label="Search products"
            className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-10 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-950 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      {showSuggestions && isOpen && debouncedQuery.trim().length >= 2 ? (
        <div className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
          {suggestions.length > 0 ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {suggestions.map((item) => {
                const effectivePrice = calculateDiscountedPrice(item.price, item.discount);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      navigate(`/products/${item.id}`);
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                  >
                    <SmartImage
                      src={item.images[0]}
                      alt={item.name}
                      wrapperClassName="h-11 w-11 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                      className="h-full w-full object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-50">
                        {item.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {item.brand} · {item.category}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                      {formatCurrency(effectivePrice)}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleSubmit}
                className="flex w-full items-center justify-between bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="px-4 py-5 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No matching products found for &ldquo;{debouncedQuery.trim()}&rdquo;.
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
