import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/categories';
import Modal from '../common/Modal';

const CURRENT_YEAR = new Date().getFullYear();

const POLICY_DETAILS = {
  shipping: {
    title: 'Shipping & Returns Policy',
    body: [
      'Orders over $150 qualify for complimentary Standard Shipping (4–6 business days) across the contiguous United States.',
      'Express Air (2–3 business days) and Next-Day Priority shipping options are calculated transparently in your shopping bag and checkout.',
      'Unused items in original packaging may be returned within 30 days of delivery for a full refund or instant store credit.',
    ],
  },
  warranty: {
    title: '2-Year ShopSphere Care Warranty',
    body: [
      'Every electronics, timepiece, and furniture item includes our 2-year hardware & craftsmanship guarantee.',
      'Coverage protects against manufacturing defects, premature battery degradation below 80%, and structural joinery issues.',
    ],
  },
  support: {
    title: 'Concierge Support',
    body: [
      'Need sizing guidance, specification clarification, or order assistance? Our product specialists respond within 2 business hours.',
      'Demo Concierge Email: concierge@shopsphere.demo · Hours: Mon–Fri 9:00 AM – 6:00 PM PT.',
    ],
  },
  privacy: {
    title: 'Privacy & Local Persistence Notice',
    body: [
      'ShopSphere is a client-side portfolio storefront application. Your cart, wishlist, theme preference, reviews, and demo account state are stored exclusively in your browser LocalStorage.',
      'No personal financial data is transmitted to external payment processors or third-party servers.',
    ],
  },
};

export default function Footer() {
  const [activePolicy, setActivePolicy] = useState(null);
  const policyContent = activePolicy ? POLICY_DETAILS[activePolicy] : null;

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-zinc-950 dark:text-white">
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
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              Curated modern goods across audio hardware, tailored apparel, studio furniture,
              athletics, and clean botanicals.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['WELCOME15', 'FREESHIP'].map((code) => (
                <span
                  key={code}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  {code}
                </span>
              ))}
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-950 uppercase dark:text-zinc-50">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-950 uppercase dark:text-zinc-50">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/profile"
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  My Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/profile?tab=orders"
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-950 uppercase dark:text-zinc-50">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('shipping')}
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Shipping &amp; Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('warranty')}
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  2-Year Warranty Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('support')}
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Concierge Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('privacy')}
                  className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Privacy &amp; Demo Notice
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-400">
          <p>&copy; {CURRENT_YEAR} ShopSphere Commerce Demo. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            {['Visa (Demo)', 'Mastercard (Demo)', 'Apple Pay (Mock)', 'SSL Simulated'].map(
              (badge) => (
                <span
                  key={badge}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {badge}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(policyContent)}
        onClose={() => setActivePolicy(null)}
        title={policyContent?.title}
      >
        <div className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {policyContent?.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </Modal>
    </footer>
  );
}
