import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionConfig } from 'framer-motion';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { STORAGE_KEYS } from '../services/storageService';
import authReducer from '../store/slices/authSlice';
import cartReducer from '../store/slices/cartSlice';
import ordersReducer from '../store/slices/ordersSlice';
import reviewsReducer from '../store/slices/reviewsSlice';
import wishlistReducer from '../store/slices/wishlistSlice';

function renderAtRoute(initialRoute = '/') {
  const testStore = configureStore({
    reducer: {
      cart: cartReducer,
      wishlist: wishlistReducer,
      auth: authReducer,
      orders: ordersReducer,
      reviews: reviewsReducer,
    },
  });

  const utils = render(
    <Provider store={testStore}>
      <ThemeProvider>
        <ToastProvider>
          <MotionConfig reducedMotion="always">
            <MemoryRouter initialEntries={[initialRoute]}>
              <App />
            </MemoryRouter>
          </MotionConfig>
        </ToastProvider>
      </ThemeProvider>
    </Provider>
  );

  return { ...utils, testStore };
}

describe('ShopSphere full application routes & interactive flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('renders Homepage sections, supports Trending tabs, ThemeToggle, and Newsletter validation', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(
      await screen.findByRole('heading', { name: /objects built for quiet daily craft/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /shop by category/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /featured essentials/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /trending now/i })).toBeInTheDocument();

    // Switch Trending tab
    await user.click(screen.getByRole('tab', { name: 'Beauty' }));
    expect(screen.getByRole('tab', { name: 'Beauty' })).toHaveAttribute('aria-selected', 'true');

    // Toggle dark theme
    const themeBtns = screen.getAllByRole('button', { name: /switch to dark mode/i });
    await user.click(themeBtns[0]);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');

    // Newsletter invalid then valid submission
    const newsletterInput = screen.getByPlaceholderText('you@example.com');
    await user.type(newsletterInput, 'not-an-email');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();

    await user.clear(newsletterInput);
    await user.type(newsletterInput, 'alex@example.com');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));
    expect(await screen.findByText(/Subscribed with/i)).toBeInTheDocument();
  });

  it('supports product filtering, sorting, and clearing filters on ProductsPage', async () => {
    const user = userEvent.setup();
    renderAtRoute('/products');

    expect(await screen.findByRole('heading', { name: 'All Products' })).toBeInTheDocument();

    // Filter by Electronics checkbox
    const electronicsCheckbox = screen.getAllByRole('checkbox', { name: /Electronics/i })[0];
    await user.click(electronicsCheckbox);
    expect(await screen.findByText(/Showing 1–6 of 6 results/i)).toBeInTheDocument();

    // Clear all filters
    const clearBtn = screen.getByRole('button', { name: /clear all filters/i });
    await user.click(clearBtn);
    expect(await screen.findByText(/Showing 1–12 of 36 results/i)).toBeInTheDocument();
  });

  it('adds product from ProductDetailsPage, updates Cart, applies WELCOME15 coupon, and validates Checkout', async () => {
    const user = userEvent.setup();
    const { testStore } = renderAtRoute('/products/ss-elec-01');

    expect(
      await screen.findByRole('heading', { name: /Studio AirPods Max Acoustic Headphones/i })
    ).toBeInTheDocument();

    // Toggle wishlist
    await user.click(screen.getByRole('button', { name: /add to wishlist/i }));
    expect(testStore.getState().wishlist.items).toContain('ss-elec-01');

    // Increase quantity to 2 and add to bag
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await user.click(screen.getByRole('button', { name: /add to bag/i }));
    expect(testStore.getState().cart.items[0].quantity).toBe(2);

    // Navigate to Cart via toast action
    await user.click(await screen.findByRole('button', { name: /view cart/i }));
    expect(await screen.findByRole('heading', { name: /Shopping Bag \(2\)/i })).toBeInTheDocument();

    // Apply promo code WELCOME15
    const couponInput = screen.getByLabelText(/promo code/i);
    await user.type(couponInput, 'WELCOME15');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    const couponMatches = await screen.findAllByText(/15% off your entire order/i);
    expect(couponMatches.length).toBeGreaterThan(0);

    // Proceed to Checkout
    await user.click(screen.getByRole('link', { name: /proceed to checkout/i }));
    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();

    // Submit empty checkout to verify Zod inline errors
    await user.click(screen.getByRole('button', { name: /place demo order/i }));
    expect(await screen.findByText(/Full name is required/i)).toBeInTheDocument();

    // Fill required checkout fields and place order
    await user.type(screen.getByLabelText(/Full Name/i), 'Alex Morgan');
    await user.type(screen.getByLabelText(/Email Address/i), 'alex@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '4155550199');
    await user.type(screen.getByLabelText(/Street Address/i), '742 Evergreen Terrace');
    await user.type(screen.getByLabelText(/^City$/i), 'San Francisco');
    await user.type(screen.getByLabelText(/State \/ Province/i), 'CA');
    await user.type(screen.getByLabelText(/Postal Code/i), '94107');
    await user.type(screen.getByLabelText(/Name on Card/i), 'Alex Morgan');
    await user.type(screen.getByLabelText(/Demo Card Number/i), '4242 4242 4242 4242');
    await user.type(screen.getByLabelText(/Expiration/i), '12/28');
    await user.type(screen.getByLabelText(/Security Code/i), '123');

    await user.click(screen.getByRole('button', { name: /place demo order/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Demo Order Confirmed/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
    expect(testStore.getState().cart.items).toHaveLength(0);
    expect(testStore.getState().orders.items[0].couponCode).toBe('WELCOME15');
  });

  it('supports Demo Login, Profile tabs, Wishlist, Forgot Password, and 404 route', async () => {
    const user = userEvent.setup();
    renderAtRoute('/login');

    expect(await screen.findByRole('heading', { name: /Sign in to ShopSphere/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Continue as Demo User/i }));

    expect(
      await screen.findByRole('heading', { name: 'Alex Morgan' }, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/Spending Activity Overview/i)).toBeInTheDocument();

    // Switch to Addresses & Order History tabs
    await user.click(screen.getByRole('button', { name: 'Addresses' }));
    expect(await screen.findByText(/Saved Shipping Addresses/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Order History' }));
    expect(await screen.findByText(/ORD-84921/)).toBeInTheDocument();

    // Forgot Password & 404
    renderAtRoute('/forgot-password');
    expect(await screen.findByRole('heading', { name: /Forgot password\?/i })).toBeInTheDocument();

    renderAtRoute('/non-existent-route');
    expect(await screen.findByRole('heading', { name: /404 — Page not found/i })).toBeInTheDocument();
  });

  it('persists cart and wishlist to LocalStorage via store subscription and renders WishlistPage', async () => {
    const user = userEvent.setup();
    const { store } = await import('../store');
    const { addToCart, clearCart } = await import('../store/slices/cartSlice');
    const { addToWishlist, clearWishlist } = await import('../store/slices/wishlistSlice');
    const { getProductById } = await import('../services/productService');

    const product = getProductById('ss-elec-01');
    store.dispatch(clearCart());
    store.dispatch(clearWishlist());
    store.dispatch(addToCart({ product, quantity: 1 }));
    store.dispatch(addToWishlist('ss-fash-01'));

    const persistedCart = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.CART));
    const persistedWishlist = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.WISHLIST));
    expect(persistedCart.items).toHaveLength(1);
    expect(persistedWishlist).toContain('ss-fash-01');

    const { unmount } = render(
      <Provider store={store}>
        <ThemeProvider>
          <ToastProvider>
            <MotionConfig reducedMotion="always">
              <MemoryRouter initialEntries={['/wishlist']}>
                <App />
              </MemoryRouter>
            </MotionConfig>
          </ToastProvider>
        </ThemeProvider>
      </Provider>
    );

    expect(
      await screen.findByRole('heading', { name: /Wishlist \(1\)/i }, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/Court Heritage High-Top Sneakers/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Move Available to Bag/i }));
    expect(store.getState().wishlist.items).toHaveLength(0);
    expect(store.getState().cart.items).toHaveLength(2);
    unmount();
  });
});
