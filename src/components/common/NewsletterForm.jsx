import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '../../hooks/useToast';
import { STORAGE_KEYS, readStorage, writeStorage } from '../../services/storageService';
import { newsletterSchema } from '../../utils/validators';

export default function NewsletterForm({ variant = 'light' }) {
  const { showToast } = useToast();
  const [subscribedEmail, setSubscribedEmail] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (data) => {
    const normalized = data.email.trim().toLowerCase();
    const list = readStorage(STORAGE_KEYS.NEWSLETTER, []);
    if (!list.includes(normalized)) {
      writeStorage(STORAGE_KEYS.NEWSLETTER, [...list, normalized]);
    }
    setSubscribedEmail(normalized);
    reset();
    showToast({
      title: 'Subscribed to ShopSphere Dispatch',
      description: 'Use code WELCOME15 at checkout for 15% off.',
      type: 'success',
    });
  };

  if (subscribedEmail) {
    return (
      <div className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Subscribed with <strong>{subscribedEmail}</strong>. Promo code{' '}
          <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-xs dark:bg-emerald-900">
            WELCOME15
          </code>{' '}
          unlocked.
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full max-w-md">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={`newsletter-email-${variant}`} className="sr-only">
            Email address
          </label>
          <input
            id={`newsletter-email-${variant}`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className="h-12 w-full rounded-full border border-zinc-200 bg-white px-5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <span>Subscribe</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {errors.email ? (
        <p role="alert" className="mt-2 pl-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errors.email.message}
        </p>
      ) : null}
    </form>
  );
}
