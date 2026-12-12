import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';

export function getAllProducts() {
  return PRODUCTS;
}

export function getProductById(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const sameCategory = PRODUCTS.filter(
    (item) => item.id !== product.id && item.category === product.category
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const sameBrand = PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      item.category !== product.category &&
      item.brand === product.brand
  );
  return [...sameCategory, ...sameBrand].slice(0, limit);
}

export function getCategoriesWithCounts() {
  return CATEGORIES.map((cat) => ({
    ...cat,
    count: PRODUCTS.filter((p) => p.category === cat.slug).length,
  }));
}

export function getAllBrands() {
  const counts = new Map();
  for (const product of PRODUCTS) {
    counts.set(product.brand, (counts.get(product.brand) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getPriceBounds() {
  let min = Infinity;
  let max = 0;
  for (const p of PRODUCTS) {
    const effective = p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
    if (effective < min) min = effective;
    if (effective > max) max = effective;
  }
  return {
    min: Math.floor(min),
    max: Math.ceil(max),
  };
}
