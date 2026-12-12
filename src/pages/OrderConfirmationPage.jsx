import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Printer,
  Truck,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import SmartImage from '../components/common/SmartImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../utils/currency';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const orders = useSelector((state) => state.orders.items);
  const order = orders.find((o) => o.id === orderId) || orders[0] || null;

  useDocumentTitle(
    order ? `Order Confirmed (${order.id})` : 'Order Confirmation',
    'Your simulated demo order confirmation receipt.'
  );

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={PackageCheck}
          title="Order record not found"
          description="We could not locate that order reference in your local browser history."
          actionLabel="Return to Storefront"
          actionTo="/products"
        />
      </div>
    );
  }

  const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-zinc-200 pb-7 sm:flex-row sm:items-center dark:border-zinc-800">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                Demo Order Confirmed
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                Thank you, {order.customer.fullName.split(' ')[0]}!
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Reference <strong className="font-mono text-zinc-900 dark:text-zinc-100">{order.id}</strong> · Placed on {orderDate}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* Shipping & Payment Grid */}
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shipping To</span>
            </div>
            <div className="mt-2.5 space-y-0.5 text-sm text-zinc-700 dark:text-zinc-300">
              <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                {order.customer.fullName}
              </p>
              <p>{order.shippingAddress.street}</p>
              {order.shippingAddress.apartment ? <p>{order.shippingAddress.apartment}</p> : null}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delivery &amp; Payment</span>
            </div>
            <div className="mt-2.5 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              <p>
                <span className="text-zinc-500 dark:text-zinc-400">Courier:</span>{' '}
                <strong className="text-zinc-950 dark:text-zinc-50">
                  {order.deliveryMethod.label}
                </strong>
              </p>
              <p>
                <span className="text-zinc-500 dark:text-zinc-400">Payment:</span>{' '}
                <strong className="text-zinc-950 dark:text-zinc-50">
                  {order.paymentSummary}
                </strong>
              </p>
              <p>
                <span className="text-zinc-500 dark:text-zinc-400">Email:</span>{' '}
                {order.customer.email}
              </p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="mt-8">
          <h2 className="text-sm font-bold tracking-wider text-zinc-950 uppercase dark:text-zinc-50">
            Items Ordered
          </h2>
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {order.items.map((item, idx) => (
              <li key={`${item.productId}-${idx}`} className="flex items-center gap-4 p-4">
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  wrapperClassName="h-16 w-16 shrink-0 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50"
                  className="h-full w-full object-contain p-2"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="truncate text-sm font-semibold text-zinc-950 hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Qty {item.quantity} · {item.color?.name}
                    {item.size && item.size !== 'One Size' ? ` · ${item.size}` : ''}
                  </p>
                </div>
                <span className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <dl className="mt-6 space-y-2 border-t border-zinc-200 pt-5 text-sm dark:border-zinc-800">
          <div className="flex justify-between">
            <dt className="text-zinc-500 dark:text-zinc-400">Subtotal</dt>
            <dd className="font-medium tabular-nums">{formatCurrency(order.totals.subtotal)}</dd>
          </div>
          {order.totals.couponDiscount > 0 ? (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <dt>Promo ({order.couponCode})</dt>
              <dd className="font-medium tabular-nums">
                -{formatCurrency(order.totals.couponDiscount)}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-zinc-500 dark:text-zinc-400">Shipping</dt>
            <dd className="font-medium tabular-nums">
              {order.totals.shippingCost === 0
                ? 'Free'
                : formatCurrency(order.totals.shippingCost)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500 dark:text-zinc-400">Tax</dt>
            <dd className="font-medium tabular-nums">{formatCurrency(order.totals.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold dark:border-zinc-800">
            <dt>Total Paid (Simulated)</dt>
            <dd className="tabular-nums">{formatCurrency(order.totals.grandTotal)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/products"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/profile?tab=orders"
            className="inline-flex h-11 items-center rounded-full border border-zinc-200 px-6 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            View Order History
          </Link>
        </div>
      </div>
    </div>
  );
}
