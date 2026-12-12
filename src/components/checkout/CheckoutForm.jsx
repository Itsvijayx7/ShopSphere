import { zodResolver } from '@hookform/resolvers/zod';
import {
  Banknote,
  CreditCard,
  Info,
  Loader2,
  Lock,
  MapPin,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { clearCart, setShippingMethod } from '../../store/slices/cartSlice';
import { placeOrder } from '../../store/slices/ordersSlice';
import {
  SHIPPING_OPTIONS,
  calculateCartTotals,
  formatCurrency,
} from '../../utils/currency';
import { checkoutSchema } from '../../utils/validators';

function generateOrderId() {
  return `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
}

export default function CheckoutForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, appliedCoupon, shippingMethod } = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const defaultAddress =
    user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || null;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultAddress?.fullName || user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      street: defaultAddress?.street || '',
      apartment: defaultAddress?.apartment || '',
      city: defaultAddress?.city || '',
      state: defaultAddress?.state || '',
      postalCode: defaultAddress?.postalCode || '',
      country: defaultAddress?.country || 'United States',
      deliveryMethod: shippingMethod || 'standard',
      paymentMethod: 'card',
      cardName: user?.name || '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
      orderNotes: '',
    },
  });

  const watchedDelivery = useWatch({ control, name: 'deliveryMethod', defaultValue: shippingMethod || 'standard' });
  const watchedPayment = useWatch({ control, name: 'paymentMethod', defaultValue: 'card' });

  useEffect(() => {
    if (watchedDelivery && watchedDelivery !== shippingMethod) {
      dispatch(setShippingMethod(watchedDelivery));
    }
  }, [watchedDelivery, shippingMethod, dispatch]);

  const applySavedAddress = (addr) => {
    setValue('fullName', addr.fullName, { shouldValidate: true });
    setValue('street', addr.street, { shouldValidate: true });
    setValue('apartment', addr.apartment || '', { shouldValidate: true });
    setValue('city', addr.city, { shouldValidate: true });
    setValue('state', addr.state, { shouldValidate: true });
    setValue('postalCode', addr.postalCode, { shouldValidate: true });
    setValue('country', addr.country, { shouldValidate: true });
    showToast({
      title: `Filled "${addr.label}" address`,
      type: 'info',
    });
  };

  const totals = calculateCartTotals({
    items,
    appliedCoupon,
    shippingMethod: watchedDelivery || shippingMethod,
  });

  const onSubmit = async (data) => {
    setSubmittingOrder(true);
    await new Promise((resolve) => setTimeout(resolve, 650));

    const orderId = generateOrderId();
    const digits = (data.cardNumber || '').replace(/\s+/g, '');
    const last4 = digits.slice(-4) || '4242';
    const paymentSummary =
      data.paymentMethod === 'card'
        ? `Demo Card ending in ${last4}`
        : data.paymentMethod === 'wallet'
        ? 'Apple Pay / Express Wallet (Mock)'
        : 'Cash on Delivery (Mock)';

    const selectedShipping =
      SHIPPING_OPTIONS.find((s) => s.id === data.deliveryMethod) || SHIPPING_OPTIONS[0];

    const newOrder = {
      id: orderId,
      userId: user?.id || 'guest',
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      customer: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
      },
      shippingAddress: {
        street: data.street,
        apartment: data.apartment,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
      },
      deliveryMethod: {
        id: selectedShipping.id,
        label: selectedShipping.label,
        price: totals.shippingCost,
      },
      paymentSummary,
      couponCode: appliedCoupon?.code || null,
      orderNotes: data.orderNotes || '',
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        brand: item.brand,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        color: item.color,
        size: item.size,
        image: item.image,
      })),
      totals: {
        subtotal: totals.subtotal,
        couponDiscount: totals.couponDiscount,
        shippingCost: totals.shippingCost,
        tax: totals.tax,
        grandTotal: totals.grandTotal,
      },
    };

    dispatch(placeOrder(newOrder));
    dispatch(clearCart());
    setSubmittingOrder(false);
    showToast({
      title: 'Order confirmed!',
      description: `Reference ${orderId}`,
      type: 'success',
    });
    navigate(`/order-confirmation/${orderId}`);
  };

  const inputClass = (hasError) =>
    `mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 ${
      hasError
        ? 'border-rose-500 focus:border-rose-500'
        : 'border-zinc-200 focus:border-zinc-500 dark:border-zinc-800 dark:focus:border-zinc-600'
    }`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* Simulated Checkout Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <div>
          <p className="font-semibold">Simulated Demo Checkout</p>
          <p className="mt-0.5 text-blue-800/80 dark:text-blue-300/80">
            This is a frontend portfolio showcase. No real payment is processed or charged, and test
            orders are saved locally in your browser.
          </p>
        </div>
      </div>

      {/* Saved Addresses Shortcut */}
      {user?.addresses && user.addresses.length > 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick-fill Saved Address</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {user.addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => applySavedAddress(addr)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500"
              >
                <span className="block font-semibold text-zinc-950 dark:text-zinc-50">
                  {addr.label}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {addr.street}, {addr.city}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Contact Information */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
          1. Contact Information
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="checkout-fullName" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              {...register('fullName')}
              className={inputClass(errors.fullName)}
            />
            {errors.fullName ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.fullName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkout-email" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Email Address
            </label>
            <input
              id="checkout-email"
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              {...register('email')}
              className={inputClass(errors.email)}
            />
            {errors.email ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkout-phone" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (415) 555-0199"
              {...register('phone')}
              className={inputClass(errors.phone)}
            />
            {errors.phone ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.phone.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Shipping Address */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
          2. Shipping Address
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="checkout-street" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Street Address
            </label>
            <input
              id="checkout-street"
              type="text"
              autoComplete="street-address"
              placeholder="742 Evergreen Terrace"
              {...register('street')}
              className={inputClass(errors.street)}
            />
            {errors.street ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.street.message}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="checkout-apartment" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Apartment, Suite, Unit (Optional)
            </label>
            <input
              id="checkout-apartment"
              type="text"
              placeholder="Apt 4B"
              {...register('apartment')}
              className={inputClass(false)}
            />
          </div>

          <div>
            <label htmlFor="checkout-city" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              autoComplete="address-level2"
              placeholder="San Francisco"
              {...register('city')}
              className={inputClass(errors.city)}
            />
            {errors.city ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.city.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkout-state" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              State / Province
            </label>
            <input
              id="checkout-state"
              type="text"
              autoComplete="address-level1"
              placeholder="CA"
              {...register('state')}
              className={inputClass(errors.state)}
            />
            {errors.state ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.state.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkout-postalCode" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Postal Code
            </label>
            <input
              id="checkout-postalCode"
              type="text"
              autoComplete="postal-code"
              placeholder="94107"
              {...register('postalCode')}
              className={inputClass(errors.postalCode)}
            />
            {errors.postalCode ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.postalCode.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="checkout-country" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Country
            </label>
            <input
              id="checkout-country"
              type="text"
              autoComplete="country-name"
              {...register('country')}
              className={inputClass(errors.country)}
            />
            {errors.country ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.country.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Delivery Method */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            3. Delivery Method
          </h2>
        </div>

        <div className="mt-4 space-y-2.5">
          {SHIPPING_OPTIONS.map((option) => {
            const selected = watchedDelivery === option.id;
            const isFree =
              option.id === 'standard' && totals.qualifiesForFreeShipping;
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                  selected
                    ? 'border-zinc-950 bg-zinc-50 dark:border-white dark:bg-zinc-800/60'
                    : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    value={option.id}
                    {...register('deliveryMethod')}
                    className="h-4 w-4 accent-zinc-950 dark:accent-white"
                  />
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {option.label}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {option.description}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {isFree ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Free</span>
                  ) : (
                    formatCurrency(option.price)
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Payment Method (Mock) */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              4. Payment Method (Demo)
            </h2>
          </div>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Mock Gateway
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { id: 'card', label: 'Credit / Debit Card', Icon: CreditCard },
            { id: 'wallet', label: 'Express Wallet', Icon: Smartphone },
            { id: 'cod', label: 'Cash on Delivery', Icon: Banknote },
          ].map(({ id, label, Icon }) => {
            const active = watchedPayment === id;
            return (
              <label
                key={id}
                className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-zinc-950 bg-zinc-50 text-zinc-950 dark:border-white dark:bg-zinc-800/70 dark:text-white'
                    : 'border-zinc-200 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  value={id}
                  {...register('paymentMethod')}
                  className="sr-only"
                />
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </label>
            );
          })}
        </div>

        {watchedPayment === 'card' ? (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-5 sm:grid-cols-2 dark:border-zinc-800">
            <div className="sm:col-span-2">
              <label htmlFor="checkout-cardName" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Name on Card
              </label>
              <input
                id="checkout-cardName"
                type="text"
                placeholder="Alex Morgan"
                {...register('cardName')}
                className={inputClass(errors.cardName)}
              />
              {errors.cardName ? (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.cardName.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="checkout-cardNumber" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Demo Card Number (e.g. 4242 4242 4242 4242)
              </label>
              <input
                id="checkout-cardNumber"
                type="text"
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                {...register('cardNumber')}
                className={inputClass(errors.cardNumber)}
              />
              {errors.cardNumber ? (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.cardNumber.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-cardExpiry" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Expiration (MM/YY)
              </label>
              <input
                id="checkout-cardExpiry"
                type="text"
                placeholder="12/28"
                {...register('cardExpiry')}
                className={inputClass(errors.cardExpiry)}
              />
              {errors.cardExpiry ? (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.cardExpiry.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-cardCvc" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Security Code
              </label>
              <input
                id="checkout-cardCvc"
                type="text"
                inputMode="numeric"
                placeholder="123"
                {...register('cardCvc')}
                className={inputClass(errors.cardCvc)}
              />
              {errors.cardCvc ? (
                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.cardCvc.message}
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            {watchedPayment === 'wallet'
              ? 'Express Wallet will simulate instant confirmation when you place your demo order.'
              : 'Pay via cash or mobile terminal upon courier handoff (simulated demo workflow).'}
          </div>
        )}

        <div className="mt-5">
          <label htmlFor="checkout-notes" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Delivery Instructions (Optional)
          </label>
          <textarea
            id="checkout-notes"
            rows={2}
            placeholder="Gate code, concierge instructions, or preferred drop-off spot..."
            {...register('orderNotes')}
            className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </section>

      <button
        type="submit"
        disabled={submittingOrder || items.length === 0}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-8 text-base font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        {submittingOrder ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Confirming Demo Order...</span>
          </>
        ) : (
          <span>Place Demo Order · {formatCurrency(totals.grandTotal)}</span>
        )}
      </button>
    </form>
  );
}
