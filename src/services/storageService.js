/**
 * Safe versioned LocalStorage wrapper with JSON serialization and fallback handling.
 */

const PREFIX = 'shopsphere';

export const STORAGE_KEYS = {
  THEME: `${PREFIX}_theme_v1`,
  CART: `${PREFIX}_cart_v1`,
  WISHLIST: `${PREFIX}_wishlist_v1`,
  AUTH: `${PREFIX}_auth_v1`,
  USERS: `${PREFIX}_users_v1`,
  ORDERS: `${PREFIX}_orders_v1`,
  REVIEWS: `${PREFIX}_reviews_v1`,
  NEWSLETTER: `${PREFIX}_newsletter_v1`,
};

export function readStorage(key, fallbackValue = null) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallbackValue;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
