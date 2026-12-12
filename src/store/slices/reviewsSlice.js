import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, readStorage } from '../../services/storageService';

const persistedReviews = readStorage(STORAGE_KEYS.REVIEWS, {});

const initialState = {
  byProduct: persistedReviews && typeof persistedReviews === 'object' ? persistedReviews : {},
};

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    addReview(state, action) {
      const { productId, review } = action.payload;
      if (!state.byProduct[productId]) {
        state.byProduct[productId] = [];
      }
      state.byProduct[productId].unshift(review);
    },
  },
});

export const { addReview } = reviewsSlice.actions;

export default reviewsSlice.reducer;
