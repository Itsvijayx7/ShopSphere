import { PackageSearch } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { ProductGridSkeleton } from '../common/LoadingSkeleton';
import ProductCard from './ProductCard';

export default function ProductGrid({
  products = [],
  layout = 'grid',
  isLoading = false,
  emptyTitle = 'No products match your filters',
  emptyDescription = 'Try broadening your search terms or clearing active filters to explore our full catalog.',
  onClearFilters,
  columnsClass = 'grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}) {
  if (isLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (!products.length) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onClearFilters ? 'Clear All Filters' : 'Browse All Products'}
        onAction={onClearFilters}
        actionTo={onClearFilters ? undefined : '/products'}
      />
    );
  }

  if (layout === 'list') {
    return (
      <div className="space-y-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} layout="list" />
        ))}
      </div>
    );
  }

  return (
    <div className={`grid ${columnsClass}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} layout="grid" />
      ))}
    </div>
  );
}
