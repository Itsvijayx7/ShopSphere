import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { CATEGORIES } from '../../data/categories';
import { logout } from '../../store/slices/authSlice';
import { setCartDrawerOpen } from '../../store/slices/cartSlice';
import SearchBar from '../common/SearchBar';
import ThemeToggle from '../common/ThemeToggle';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const routeKey = `${location.pathname}${location.search}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);

  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  }

  const categoriesRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (categoriesRef.current && !categoriesRef.current.contains(e.target)) {
        setCategoriesOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setCategoriesOpen(false);
        setAccountOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setAccountOpen(false);
    showToast({
      title: 'Signed out',
      description: 'Your bag and wishlist remain saved locally.',
      type: 'info',
    });
    if (location.pathname === '/profile') {
      navigate('/');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-zinc-950 dark:text-white'
        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand + Mobile Menu Button */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-zinc-700 hover:bg-zinc-100 lg:hidden dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/"
            className="flex items-center gap-2.5 text-zinc-950 dark:text-white"
            aria-label="ShopSphere Home"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-950 dark:bg-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 text-white dark:text-zinc-950"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
                <ellipse cx="12" cy="12" rx="4" ry="8" stroke="#3B82F6" strokeWidth="1.8" />
                <path d="M4 12H20" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              ShopSphere
            </span>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          <NavLink to="/products" end className={navLinkClass}>
            Shop All
          </NavLink>

          <div ref={categoriesRef} className="relative">
            <button
              type="button"
              onClick={() => setCategoriesOpen((v) => !v)}
              aria-expanded={categoriesOpen}
              className="inline-flex items-center gap-1 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              <span>Categories</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {categoriesOpen ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${encodeURIComponent(cat.slug)}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="flex flex-col rounded-xl px-3.5 py-2.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800"
                    >
                      <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {cat.name}
                      </span>
                      <span className="line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {cat.tagline}
                      </span>
                    </Link>
                  ))}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <Link
            to="/products?sort=popularity"
            className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            Trending
          </Link>
          <Link
            to="/products?sort=newest"
            className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            New Arrivals
          </Link>
        </nav>

        {/* Desktop Search */}
        <div className="hidden max-w-xs flex-1 md:block lg:max-w-sm">
          <SearchBar />
        </div>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Toggle search bar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 md:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <ThemeToggle className="hidden sm:inline-flex" />

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlistCount > 0 ? (
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold tabular-nums text-white">
                {wishlistCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => {
              if (location.pathname === '/cart') {
                navigate('/cart');
              } else {
                dispatch(setCartDrawerOpen(true));
              }
            }}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative inline-flex h-10 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-3 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden text-xs font-semibold tabular-nums sm:inline">
              {cartCount}
            </span>
            {cartCount > 0 ? (
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1 text-[10px] font-bold tabular-nums text-white sm:hidden dark:bg-white dark:text-zinc-950">
                {cartCount}
              </span>
            ) : null}
          </button>

          {/* Account Menu */}
          {isAuthenticated && user ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-label="Account menu"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white pr-3 pl-1.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
                  {user.name?.charAt(0).toUpperCase() || 'A'}
                </span>
                <span className="hidden max-w-24 truncate lg:inline">
                  {user.name?.split(' ')[0]}
                </span>
              </button>

              <AnimatePresence>
                {accountOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="border-b border-zinc-100 px-3 py-2.5 dark:border-zinc-800">
                      <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <User className="h-4 w-4" aria-hidden="true" />
                      <span>Profile &amp; Settings</span>
                    </Link>
                    <Link
                      to="/profile?tab=orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Package className="h-4 w-4" aria-hidden="true" />
                      <span>Order History</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      <AnimatePresence>
        {mobileSearchOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-zinc-200 px-4 py-3 md:hidden dark:border-zinc-800"
          >
            <SearchBar />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-zinc-200 bg-white lg:hidden dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="space-y-4 px-4 py-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Browse
                </span>
                <ThemeToggle />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/products"
                  className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                >
                  Shop All
                </Link>
                <Link
                  to="/products?sort=popularity"
                  className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                >
                  Trending
                </Link>
                <Link
                  to="/cart"
                  className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                >
                  Bag ({cartCount})
                </Link>
                <Link
                  to="/wishlist"
                  className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                >
                  Wishlist ({wishlistCount})
                </Link>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${encodeURIComponent(cat.slug)}`}
                      className="rounded-xl bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
                {isAuthenticated ? (
                  <div className="flex items-center justify-between">
                    <Link
                      to="/profile"
                      className="text-sm font-semibold text-zinc-950 dark:text-zinc-50"
                    >
                      My Account ({user?.name})
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/login"
                      className="flex-1 rounded-full bg-zinc-950 py-2.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 rounded-full border border-zinc-200 py-2.5 text-center text-sm font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
