import { configureStore } from '@reduxjs/toolkit';
import { STORAGE_KEYS, writeStorage } from '../services/storageService';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import ordersReducer from './slices/ordersSlice';
import reviewsReducer from './slices/reviewsSlice';
import wishlistReducer from './slices/wishlistSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    orders: ordersReducer,
    reviews: reviewsReducer,
  },
});

let previousSnapshot = {};

store.subscribe(() => {
  const state = store.getState();

  const cartSnapshot = {
    items: state.cart.items,
    appliedCoupon: state.cart.appliedCoupon,
    shippingMethod: state.cart.shippingMethod,
  };
  if (previousSnapshot.cart !== cartSnapshot && JSON.stringify(previousSnapshot.cart) !== JSON.stringify(cartSnapshot)) {
    writeStorage(STORAGE_KEYS.CART, cartSnapshot);
    previousSnapshot.cart = cartSnapshot;
  }

  if (previousSnapshot.wishlist !== state.wishlist.items) {
    writeStorage(STORAGE_KEYS.WISHLIST, state.wishlist.items);
    previousSnapshot.wishlist = state.wishlist.items;
  }

  const authSnapshot = {
    user: state.auth.user,
    isAuthenticated: state.auth.isAuthenticated,
  };
  if (
    previousSnapshot.user !== state.auth.user ||
    previousSnapshot.isAuthenticated !== state.auth.isAuthenticated
  ) {
    writeStorage(STORAGE_KEYS.AUTH, authSnapshot);
    previousSnapshot.user = state.auth.user;
    previousSnapshot.isAuthenticated = state.auth.isAuthenticated;
  }

  if (previousSnapshot.orders !== state.orders.items) {
    writeStorage(STORAGE_KEYS.ORDERS, state.orders.items);
    previousSnapshot.orders = state.orders.items;
  }

  if (previousSnapshot.reviews !== state.reviews.byProduct) {
    writeStorage(STORAGE_KEYS.REVIEWS, state.reviews.byProduct);
    previousSnapshot.reviews = state.reviews.byProduct;
  }
});
