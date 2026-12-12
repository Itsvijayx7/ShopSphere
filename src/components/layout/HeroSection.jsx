import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../../assets/hero-showcase.jpg';

export default function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
              Season 04 · Flagship Curation
            </span>

            <h1
              id="hero-heading"
              className="mt-5 font-display text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08] dark:text-white"
            >
              Objects built for quiet daily craft.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Discover precision-milled acoustics, architectural apparel, minimalist living pieces,
              and clean botanicals—vetted for longevity and timeless restraint.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-zinc-950 px-7 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-95 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <span>Shop Collection</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/products?category=Electronics"
                className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Explore Hardware
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <Truck className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-200" aria-hidden="true" />
                <span>Free over $150</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-200" aria-hidden="true" />
                <span>2-Yr Warranty</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <RotateCcw className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-200" aria-hidden="true" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
            className="relative lg:col-span-7"
          >
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-200 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
              <img
                src={heroImage}
                alt="Curated matte black wireless headphones, brushed titanium watch, and frosted amber skincare bottle on sandstone pedestals"
                className="aspect-[16/10] w-full object-cover"
              />

              <Link
                to="/products/ss-elec-01"
                className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl border border-white/25 bg-zinc-950/75 px-4 py-3 text-white backdrop-blur-md transition-colors hover:bg-zinc-950/85 sm:right-auto sm:w-auto sm:min-w-72"
              >
                <div>
                  <p className="text-[11px] font-medium text-zinc-300">
                    Featured Drop
                  </p>
                  <p className="text-sm font-semibold">
                    Studio AirPods Max · $494.10
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
