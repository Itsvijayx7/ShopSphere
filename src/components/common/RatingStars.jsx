import { Star } from 'lucide-react';

export default function RatingStars({
  rating = 0,
  reviewCount,
  showNumeric = true,
  size = 'sm',
  className = '',
}) {
  const iconSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${className}`}
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => {
          const isFull = rounded >= index;
          const isHalf = !isFull && rounded >= index - 0.5;

          return (
            <span key={index} className="relative inline-flex">
              <Star className={`${iconSize} text-zinc-200 dark:text-zinc-700`} />
              {isFull || isHalf ? (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isFull ? '100%' : '50%' }}
                >
                  <Star className={`${iconSize} fill-amber-400 text-amber-400`} />
                </span>
              ) : null}
            </span>
          );
        })}
      </div>

      {showNumeric ? (
        <span className="text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
          {rating.toFixed(1)}
        </span>
      ) : null}

      {typeof reviewCount === 'number' ? (
        <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          ({reviewCount})
        </span>
      ) : null}
    </div>
  );
}
