import { ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/filters';

export default function SortDropdown({ value, onChange, className = '' }) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <ArrowUpDown
        className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-zinc-400"
        aria-hidden="true"
      />
      <label htmlFor="product-sort-select" className="sr-only">
        Sort products
      </label>
      <select
        id="product-sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 appearance-none rounded-full border border-zinc-200 bg-white pr-8 pl-9 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            Sort: {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
