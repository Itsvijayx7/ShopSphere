import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, readStorage } from '../../services/storageService';

const persistedCart = readStorage(STORAGE_KEYS.CART, {
  items: [],
  appliedCoupon: null,
  shippingMethod: 'standard',
});

const initialState = {
  items: Array.isArray(persistedCart?.items) ? persistedCart.items : [],
  appliedCoupon: persistedCart?.appliedCoupon || null,
  shippingMethod: persistedCart?.shippingMethod || 'standard',
  drawerOpen: false,
};

export function createVariantKey(productId, colorName = 'Standard', size = 'One Size') {
  return `${productId}__${colorName}__${size}`;
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const {
        product,
        color,
        size = 'One Size',
        quantity = 1,
        openDrawer = false,
      } = action.payload;

      if (!product || product.stock <= 0) return;

      const selectedColor = color || product.colors?.[0] || { name: 'Standard', hex: '#18181B' };
      const selectedSize = size || product.sizes?.[0] || 'One Size';
      const variantKey = createVariantKey(product.id, selectedColor.name, selectedSize);
      const effectivePrice =
        product.discount > 0
          ? Number((product.price * (1 - product.discount / 100)).toFixed(2))
          : Number(product.price.toFixed(2));

      const existing = state.items.find((item) => item.variantKey === variantKey);
      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + quantity);
        existing.maxStock = product.stock;
      } else {
        state.items.push({
          variantKey,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: effectivePrice,
          originalPrice: Number(product.price.toFixed(2)),
          discount: product.discount || 0,
          image: product.images?.[0] || '',
          color: selectedColor,
          size: selectedSize,
          quantity: Math.min(product.stock, Math.max(1, quantity)),
          maxStock: product.stock,
        });
      }

      if (openDrawer) {
        state.drawerOpen = true;
      }
    },
    removeFromCart(state, action) {
      const variantKey = action.payload;
      state.items = state.items.filter((item) => item.variantKey !== variantKey);
      if (state.items.length === 0) {
        state.appliedCoupon = null;
      }
    },
    updateQuantity(state, action) {
      const { variantKey, quantity } = action.payload;
      const item = state.items.find((entry) => entry.variantKey === variantKey);
      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.variantKey !== variantKey);
        if (state.items.length === 0) {
          state.appliedCoupon = null;
        }
        return;
      }

      item.quantity = Math.min(item.maxStock || 99, Math.max(1, quantity));
    },
    applyCoupon(state, action) {
      state.appliedCoupon = action.payload;
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
    },
    setShippingMethod(state, action) {
      state.shippingMethod = action.payload;
    },
    setCartDrawerOpen(state, action) {
      state.drawerOpen = Boolean(action.payload);
    },
    clearCart(state) {
      state.items = [];
      state.appliedCoupon = null;
      state.shippingMethod = 'standard';
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  setShippingMethod,
  setCartDrawerOpen,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
