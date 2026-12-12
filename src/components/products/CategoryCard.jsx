import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SmartImage from '../common/SmartImage';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.slug)}`}
      className="group relative block overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="aspect-[4/3] w-full overflow-hidden">
        <SmartImage
          src={category.image}
          alt={category.name}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t ${category.accent}`}
      />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md">
            {category.count} items
          </span>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-white">
            {category.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-zinc-200/90">
            {category.tagline}
          </p>
        </div>
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
