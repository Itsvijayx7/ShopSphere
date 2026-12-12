import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, readStorage } from '../../services/storageService';

const persistedWishlist = readStorage(STORAGE_KEYS.WISHLIST, []);

const initialState = {
  items: Array.isArray(persistedWishlist) ? persistedWishlist : [],
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(state, action) {
      const productId = action.payload;
      if (state.items.includes(productId)) {
        state.items = state.items.filter((id) => id !== productId);
      } else {
        state.items.unshift(productId);
      }
    },
    addToWishlist(state, action) {
      const productId = action.payload;
      if (!state.items.includes(productId)) {
        state.items.unshift(productId);
      }
    },
    removeFromWishlist(state, action) {
      const productId = action.payload;
      state.items = state.items.filter((id) => id !== productId);
    },
    clearWishlist(state) {
      state.items = [];
    },
  },
});

export const { toggleWishlist, addToWishlist, removeFromWishlist, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
