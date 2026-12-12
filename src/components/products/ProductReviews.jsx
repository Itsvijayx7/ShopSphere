import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useToast } from '../../hooks/useToast';
import { addReview } from '../../store/slices/reviewsSlice';
import { reviewSchema } from '../../utils/validators';
import Modal from '../common/Modal';
import RatingStars from '../common/RatingStars';

const EMPTY_REVIEWS = [];

function buildReviewRecord(data, isVerified) {
  return {
    id: `rev-u-${Date.now()}`,
    author: data.author.trim(),
    rating: data.rating,
    title: data.title.trim(),
    comment: data.comment.trim(),
    date: new Date().toISOString().slice(0, 10),
    verified: isVerified,
  };
}

export default function ProductReviews({ product }) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const user = useSelector((state) => state.auth.user);
  const customReviews = useSelector(
    (state) => state.reviews.byProduct[product.id] || EMPTY_REVIEWS
  );
  const [modalOpen, setModalOpen] = useState(false);

  const allReviews = useMemo(
    () => [...customReviews, ...(product.reviews || [])],
    [customReviews, product.reviews]
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      author: user?.name || '',
      rating: 5,
      title: '',
      comment: '',
    },
  });

  const selectedRating = useWatch({ control, name: 'rating', defaultValue: 5 });

  const onSubmit = (data) => {
    dispatch(
      addReview({
        productId: product.id,
        review: buildReviewRecord(data, Boolean(user)),
      })
    );
    reset({
      author: user?.name || '',
      rating: 5,
      title: '',
      comment: '',
    });
    setModalOpen(false);
    showToast({
      title: 'Review published',
      description: 'Thank you for sharing your feedback.',
      type: 'success',
    });
  };

  const breakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (allReviews.length === 0) return counts;
    for (const r of allReviews) {
      const bucket = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[bucket] += 1;
    }
    return counts;
  }, [allReviews]);

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="border-t border-zinc-200 pt-14 dark:border-zinc-800">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 id="reviews-heading" className="text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Verified buyer impressions and community feedback
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>Write a Review</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/60 lg:col-span-4">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              {product.rating.toFixed(1)}
            </span>
            <div>
              <RatingStars rating={product.rating} showNumeric={false} size="lg" />
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Based on {product.reviewCount + customReviews.length} global reviews
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = breakdown[star] || 0;
              const pct = allReviews.length > 0 ? Math.round((count / allReviews.length) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-8 font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                    {star} ★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right tabular-nums text-zinc-500 dark:text-zinc-400">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          {allReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <RatingStars rating={review.rating} showNumeric={false} />
                <span className="text-xs text-zinc-400">{review.date}</span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {review.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {review.comment}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {review.author}
                </span>
                {review.verified ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified Buyer
                  </span>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Review ${product.name}`}
        description="Your feedback helps fellow shoppers make informed choices."
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Rating
            </span>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue('rating', value, { shouldValidate: true })}
                  aria-label={`Rate ${value} stars`}
                  className="rounded-lg p-1.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 ${
                      value <= selectedRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="review-author" className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Your Name
            </label>
            <input
              id="review-author"
              type="text"
              {...register('author')}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            {errors.author ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.author.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="review-title" className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Headline
            </label>
            <input
              id="review-title"
              type="text"
              placeholder="Summarize your impression"
              {...register('title')}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            {errors.title ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Review
            </label>
            <textarea
              id="review-comment"
              rows={4}
              placeholder="Share details on quality, fit, or everyday performance..."
              {...register('comment')}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-sm text-zinc-950 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            {errors.comment ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.comment.message}</p>
            ) : null}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 rounded-full border border-zinc-200 px-5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-zinc-950 px-6 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Publish Review
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
