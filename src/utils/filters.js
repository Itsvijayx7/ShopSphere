import { calculateDiscountedPrice } from './currency.js';

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'popularity', label: 'Most Popular' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Highest Rated' },
];

export function getEffectivePrice(product) {
  return calculateDiscountedPrice(product.price, product.discount);
}

export function filterAndSortProducts(products, filters) {
  const {
    search = '',
    categories = [],
    brands = [],
    minPrice = 0,
    maxPrice = Infinity,
    minRating = 0,
    inStockOnly = false,
    sortBy = 'featured',
  } = filters;

  const normalizedSearch = search.trim().toLowerCase();
  const categorySet = new Set(categories.map((c) => c.toLowerCase()));
  const brandSet = new Set(brands.map((b) => b.toLowerCase()));

  const filtered = products.filter((product) => {
    if (normalizedSearch) {
      const haystack = [
        product.name,
        product.brand,
        product.category,
        product.tagline,
        product.description,
        ...(product.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }

    if (categorySet.size > 0 && !categorySet.has(product.category.toLowerCase())) {
      return false;
    }

    if (brandSet.size > 0 && !brandSet.has(product.brand.toLowerCase())) {
      return false;
    }

    const effectivePrice = getEffectivePrice(product);
    if (effectivePrice < minPrice || effectivePrice > maxPrice) {
      return false;
    }

    if (minRating > 0 && product.rating < minRating) {
      return false;
    }

    if (inStockOnly && product.stock <= 0) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      break;
    case 'price_desc':
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      break;
    case 'popularity':
      sorted.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
      break;
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'rating_desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const scoreA = (a.featured ? 4 : 0) + (a.trending ? 2 : 0) + (a.bestSeller ? 1 : 0);
        const scoreB = (b.featured ? 4 : 0) + (b.trending ? 2 : 0) + (b.bestSeller ? 1 : 0);
        return scoreB - scoreA || b.rating - a.rating;
      });
      break;
  }

  return sorted;
}

export function paginateItems(items, page = 1, pageSize = 12) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  return {
    items: items.slice(startIndex, endIndex),
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex,
  };
}
