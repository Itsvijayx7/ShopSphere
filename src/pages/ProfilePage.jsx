import { zodResolver } from '@hookform/resolvers/zod';
import {
  BarChart3,
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import SmartImage from '../components/common/SmartImage';
import ThemeToggle from '../components/common/ThemeToggle';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAllProducts } from '../services/productService';
import {
  addAddress,
  deleteAddress,
  loginDemoUser,
  logout,
  setDefaultAddress,
  updateAddress,
  updatePreferences,
  updateProfile,
} from '../store/slices/authSlice';
import { addToCart } from '../store/slices/cartSlice';
import { cancelOrder, resetDemoOrders } from '../store/slices/ordersSlice';
import { removeFromWishlist } from '../store/slices/wishlistSlice';
import { calculateDiscountedPrice, formatCurrency } from '../utils/currency';
import { addressSchema, profileSchema } from '../utils/validators';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: BarChart3 },
  { id: 'details', label: 'Personal Details', Icon: User },
  { id: 'addresses', label: 'Addresses', Icon: MapPin },
  { id: 'orders', label: 'Order History', Icon: Package },
  { id: 'wishlist', label: 'Wishlist', Icon: Heart },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export default function ProfilePage() {
  useDocumentTitle('My Account', 'Manage your profile, addresses, order history, and account preferences.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const { isDark } = useTheme();

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const allOrders = useSelector((state) => state.orders.items);
  const wishlistIds = useSelector((state) => state.wishlist.items);

  const activeTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';

  const setActiveTab = (tabId) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const userOrders = useMemo(() => {
    if (!user) return [];
    return allOrders.filter(
      (order) => order.userId === user.id || order.userId === 'guest'
    );
  }, [allOrders, user]);

  const savedProducts = useMemo(() => {
    const map = new Map(getAllProducts().map((p) => [p.id, p]));
    return wishlistIds.map((id) => map.get(id)).filter(Boolean);
  }, [wishlistIds]);

  const totalSpent = useMemo(
    () =>
      userOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + (o.totals?.grandTotal || 0), 0),
    [userOrders]
  );

  const chartData = useMemo(() => {
    const monthTotals = new Map();
    for (const order of userOrders) {
      if (order.status === 'Cancelled') continue;
      const date = new Date(order.createdAt);
      const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthTotals.set(label, Number(((monthTotals.get(label) || 0) + order.totals.grandTotal).toFixed(2)));
    }
    const entries = Array.from(monthTotals.entries()).map(([month, spend]) => ({
      month,
      spend,
    }));
    return entries.reverse();
  }, [userOrders]);

  // Personal Details Form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfileForm,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    },
  });

  useEffect(() => {
    if (user) {
      resetProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user, resetProfileForm]);

  const onSaveProfile = (data) => {
    dispatch(updateProfile(data));
    showToast({
      title: 'Profile updated',
      description: 'Personal details saved locally.',
      type: 'success',
    });
  };

  // Address Modal Form
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const {
    register: registerAddress,
    handleSubmit: handleAddressSubmit,
    reset: resetAddressForm,
    formState: { errors: addressErrors },
  } = useForm({
    resolver: zodResolver(addressSchema),
  });

  const openAddAddressModal = () => {
    setEditingAddress(null);
    resetAddressForm({
      label: '',
      fullName: user?.name || '',
      street: '',
      apartment: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: !(user?.addresses && user.addresses.length > 0),
    });
    setAddressModalOpen(true);
  };

  const openEditAddressModal = (addr) => {
    setEditingAddress(addr);
    resetAddressForm({
      label: addr.label,
      fullName: addr.fullName,
      street: addr.street,
      apartment: addr.apartment || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: Boolean(addr.isDefault),
    });
    setAddressModalOpen(true);
  };

  const onSaveAddress = (data) => {
    if (editingAddress) {
      dispatch(updateAddress({ ...data, id: editingAddress.id }));
      showToast({ title: 'Address updated', type: 'success' });
    } else {
      dispatch(addAddress(data));
      showToast({ title: 'Address added', type: 'success' });
    }
    setAddressModalOpen(false);
  };

  const handleReorder = (order) => {
    const productMap = new Map(getAllProducts().map((p) => [p.id, p]));
    let addedCount = 0;
    for (const item of order.items) {
      const product = productMap.get(item.productId);
      if (product && product.stock > 0) {
        dispatch(
          addToCart({
            product,
            color: item.color,
            size: item.size,
            quantity: item.quantity,
          })
        );
        addedCount += 1;
      }
    }
    if (addedCount > 0) {
      showToast({
        title: `Added ${addedCount} item(s) to bag`,
        description: `From order ${order.id}`,
        type: 'success',
        action: { label: 'View Cart', to: '/cart' },
      });
    } else {
      showToast({
        title: 'Items unavailable',
        description: 'Products from this order are currently out of stock.',
        type: 'info',
      });
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm sm:p-12 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white">
            <User className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-zinc-950 dark:text-white">
            Sign in to view your ShopSphere Account
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Manage saved delivery addresses, review past orders, view spending analytics, and sync
            account preferences.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                dispatch(loginDemoUser());
                showToast({
                  title: 'Signed in as Alex Morgan',
                  description: 'Demo profile loaded with sample order history.',
                  type: 'success',
                });
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Try Demo Account</span>
            </button>
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 px-6 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-xl font-bold text-white dark:bg-white dark:text-zinc-950">
            {user.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-zinc-950 sm:text-2xl dark:text-white">
                {user.name}
              </h1>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {user.tier || 'Member'}
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.email} · Member since {user.memberSince}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            dispatch(logout());
            showToast({ title: 'Signed out', type: 'info' });
            navigate('/');
          }}
          className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:self-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Navigation Tabs */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Profile sections"
            className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0"
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-9">
          {activeTab === 'overview' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Total Lifetime Spend
                  </p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {formatCurrency(totalSpent)}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Orders Placed
                  </p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {userOrders.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Saved Wishlist Items
                  </p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {savedProducts.length}
                  </p>
                </div>
              </div>

              {/* Spending Analytics Chart (Recharts) */}
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-zinc-950 dark:text-white">
                      Spending Activity Overview
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Monthly order totals across your account history
                    </p>
                  </div>
                </div>

                {chartData.length > 0 ? (
                  <div className="mt-6 h-64 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={isDark ? '#27272a' : '#e4e4e7'}
                        />
                        <XAxis
                          dataKey="month"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 12, fill: isDark ? '#a1a1aa' : '#52525b' }}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val) => `$${val}`}
                          tick={{ fontSize: 12, fill: isDark ? '#a1a1aa' : '#52525b' }}
                        />
                        <Tooltip
                          cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                          contentStyle={{
                            borderRadius: '12px',
                            border: isDark ? '1px solid #27272a' : '1px solid #e4e4e7',
                            backgroundColor: isDark ? '#09090b' : '#ffffff',
                            color: isDark ? '#fafafa' : '#09090b',
                            fontSize: '12px',
                          }}
                          formatter={(value) => [formatCurrency(value), 'Spent']}
                        />
                        <Bar
                          dataKey="spend"
                          radius={[8, 8, 0, 0]}
                          fill={isDark ? '#3b82f6' : '#09090b'}
                          maxBarSize={52}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
                    Place an order to visualize your monthly spending trends.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {activeTab === 'details' ? (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                Personal Details
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Keep your contact profile up to date for faster checkout.
              </p>

              <form onSubmit={handleProfileSubmit(onSaveProfile)} noValidate className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      {...registerProfile('name')}
                      className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                    {profileErrors.name ? (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {profileErrors.name.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="prof-email" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Email Address
                    </label>
                    <input
                      id="prof-email"
                      type="email"
                      {...registerProfile('email')}
                      className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                    {profileErrors.email ? (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {profileErrors.email.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    placeholder="+1 (415) 555-0199"
                    {...registerProfile('phone')}
                    className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                  {profileErrors.phone ? (
                    <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {profileErrors.phone.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Style &amp; Workspace Bio (Optional)
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    {...registerProfile('bio')}
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                  {profileErrors.bio ? (
                    <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {profileErrors.bio.message}
                    </p>
                  ) : null}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          {activeTab === 'addresses' ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                    Saved Shipping Addresses
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Select any saved address in 1 click during checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddAddressModal}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Address</span>
                </button>
              </div>

              {(!user.addresses || user.addresses.length === 0) ? (
                <EmptyState
                  icon={MapPin}
                  title="No saved addresses"
                  description="Add a home or studio address to speed up simulated checkout."
                  actionLabel="Add First Address"
                  onAction={openAddAddressModal}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {user.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`flex flex-col justify-between rounded-2xl border p-5 ${
                        addr.isDefault
                          ? 'border-zinc-950 bg-zinc-50/80 dark:border-white dark:bg-zinc-900'
                          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-zinc-950 dark:text-white">
                            {addr.label}
                          </span>
                          {addr.isDefault ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Default
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2.5 space-y-0.5 text-sm text-zinc-600 dark:text-zinc-300">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">
                            {addr.fullName}
                          </p>
                          <p>{addr.street}</p>
                          {addr.apartment ? <p>{addr.apartment}</p> : null}
                          <p>
                            {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p>{addr.country}</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
                        <button
                          type="button"
                          onClick={() => openEditAddressModal(addr)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => {
                              dispatch(setDefaultAddress(addr.id));
                              showToast({ title: `${addr.label} set as default`, type: 'info' });
                            }}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                          >
                            Set Default
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => {
                            dispatch(deleteAddress(addr.id));
                            showToast({ title: 'Address deleted', type: 'info' });
                          }}
                          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === 'orders' ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Order History ({userOrders.length})
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Track deliveries, inspect receipts, or reorder past favorites.
                </p>
              </div>

              {userOrders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders placed yet"
                  description="Once you place a demo order, your itemized receipts and status updates will appear here."
                  actionLabel="Browse Products"
                  actionTo="/products"
                />
              ) : (
                <div className="space-y-4">
                  {userOrders.map((order) => {
                    const statusStyle =
                      order.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : order.status === 'Cancelled'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300';

                    return (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-sm font-bold text-zinc-950 dark:text-white">
                              {order.id}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle}`}>
                              {order.status}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="text-base font-bold tabular-nums text-zinc-950 dark:text-white">
                            {formatCurrency(order.totals.grandTotal)}
                          </span>
                        </div>

                        <div className="mt-4 space-y-3">
                          {order.items.map((item, idx) => (
                            <div key={`${order.id}-${idx}`} className="flex items-center gap-3">
                              <SmartImage
                                src={item.image}
                                alt={item.name}
                                wrapperClassName="h-12 w-12 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                                className="h-full w-full object-contain p-1.5"
                              />
                              <div className="min-w-0 flex-1">
                                <Link
                                  to={`/products/${item.productId}`}
                                  className="truncate text-sm font-medium text-zinc-950 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                                >
                                  {item.name}
                                </Link>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                  Qty {item.quantity} · {formatCurrency(item.price)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                          <Link
                            to={`/order-confirmation/${order.id}`}
                            className="inline-flex h-9 items-center rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            View Receipt
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reorder</span>
                          </button>
                          {(order.status === 'Confirmed' || order.status === 'In Transit') ? (
                            <button
                              type="button"
                              onClick={() => {
                                dispatch(cancelOrder(order.id));
                                showToast({ title: `Order ${order.id} cancelled`, type: 'info' });
                              }}
                              className="ml-auto text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                            >
                              Cancel Order
                            </button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === 'wishlist' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                    Saved Wishlist ({savedProducts.length})
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Quick access to your saved items.
                  </p>
                </div>
                <Link
                  to="/wishlist"
                  className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open full Wishlist page
                </Link>
              </div>

              {savedProducts.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="No saved items"
                  description="Tap the heart icon on any item while browsing to save it here."
                  actionLabel="Browse Products"
                  actionTo="/products"
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {savedProducts.map((product) => {
                    const price = calculateDiscountedPrice(product.price, product.discount);
                    return (
                      <div
                        key={product.id}
                        className="flex items-center gap-3.5 rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900"
                      >
                        <SmartImage
                          src={product.images[0]}
                          alt={product.name}
                          wrapperClassName="h-16 w-16 shrink-0 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                          className="h-full w-full object-contain p-2"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/products/${product.id}`}
                            className="block truncate text-sm font-semibold text-zinc-950 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs font-bold tabular-nums text-zinc-600 dark:text-zinc-300">
                            {formatCurrency(price)}
                          </p>
                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              disabled={product.stock <= 0}
                              onClick={() => {
                                dispatch(
                                  addToCart({
                                    product,
                                    color: product.colors?.[0],
                                    size: product.sizes?.[0] || 'One Size',
                                    quantity: 1,
                                  })
                                );
                                dispatch(removeFromWishlist(product.id));
                                showToast({
                                  title: 'Moved to bag',
                                  description: product.name,
                                  type: 'success',
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-zinc-950"
                            >
                              <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                              <span>{product.stock <= 0 ? 'Sold Out' : 'Add to Bag'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => dispatch(removeFromWishlist(product.id))}
                              className="text-[11px] font-medium text-zinc-500 hover:text-rose-600 dark:text-zinc-400"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === 'settings' ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Appearance &amp; Notifications
                </h2>

                <div className="mt-5 flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                      Theme Mode
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Currently using {isDark ? 'Dark' : 'Light'} studio theme
                    </p>
                  </div>
                  <ThemeToggle />
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      key: 'orderUpdates',
                      title: 'Order & Shipment Updates',
                      desc: 'Simulated status alerts when orders ship or arrive',
                    },
                    {
                      key: 'newDrops',
                      title: 'New Hardware & Drop Alerts',
                      desc: 'Early access notices for seasonal collections',
                    },
                    {
                      key: 'weeklyCurated',
                      title: 'Weekly Editorial Dispatch',
                      desc: 'Curated object stories and design guides',
                    },
                  ].map((pref) => {
                    const enabled = Boolean(user.preferences?.[pref.key]);
                    return (
                      <label
                        key={pref.key}
                        className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 px-4 py-3 dark:border-zinc-800"
                      >
                        <div>
                          <p className="text-sm font-medium text-zinc-950 dark:text-white">
                            {pref.title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {pref.desc}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => {
                            dispatch(updatePreferences({ [pref.key]: e.target.checked }));
                            showToast({ title: 'Preferences saved', type: 'info' });
                          }}
                          className="h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                  Demo Data Controls
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Restore the initial demo order history or sign out of this session.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(resetDemoOrders());
                      showToast({ title: 'Sample order history restored', type: 'info' });
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restore Sample Orders</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      dispatch(logout());
                      showToast({ title: 'Signed out', type: 'info' });
                      navigate('/');
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={handleAddressSubmit(onSaveAddress)} noValidate className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-label" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Label (e.g. Home, Office)
              </label>
              <input
                id="addr-label"
                type="text"
                {...registerAddress('label')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
              {addressErrors.label ? (
                <p className="mt-1 text-xs text-rose-600">{addressErrors.label.message}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="addr-fullName" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Recipient Name
              </label>
              <input
                id="addr-fullName"
                type="text"
                {...registerAddress('fullName')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
              {addressErrors.fullName ? (
                <p className="mt-1 text-xs text-rose-600">{addressErrors.fullName.message}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="addr-street" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Street Address
            </label>
            <input
              id="addr-street"
              type="text"
              {...registerAddress('street')}
              className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
            {addressErrors.street ? (
              <p className="mt-1 text-xs text-rose-600">{addressErrors.street.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="addr-apt" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Apt / Suite (Optional)
              </label>
              <input
                id="addr-apt"
                type="text"
                {...registerAddress('apartment')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label htmlFor="addr-city" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                City
              </label>
              <input
                id="addr-city"
                type="text"
                {...registerAddress('city')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
              {addressErrors.city ? (
                <p className="mt-1 text-xs text-rose-600">{addressErrors.city.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="addr-state" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                State
              </label>
              <input
                id="addr-state"
                type="text"
                {...registerAddress('state')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
              {addressErrors.state ? (
                <p className="mt-1 text-xs text-rose-600">{addressErrors.state.message}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="addr-zip" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Postal Code
              </label>
              <input
                id="addr-zip"
                type="text"
                {...registerAddress('postalCode')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
              {addressErrors.postalCode ? (
                <p className="mt-1 text-xs text-rose-600">{addressErrors.postalCode.message}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="addr-country" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Country
              </label>
              <input
                id="addr-country"
                type="text"
                {...registerAddress('country')}
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              {...registerAddress('isDefault')}
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
            />
            <span>Set as default shipping address</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => setAddressModalOpen(false)}
              className="h-10 rounded-full border border-zinc-200 px-5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              {editingAddress ? 'Update Address' : 'Save Address'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
