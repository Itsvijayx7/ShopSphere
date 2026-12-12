import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { useState } from 'react';
import Modal from '../common/Modal';
import SmartImage from '../common/SmartImage';

export default function ProductGallery({ images = [], productName }) {
  const safeImages = images.length > 0 ? images : [''];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const currentImage = safeImages[activeIndex] || safeImages[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      <div className="group relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="aspect-square w-full">
          <SmartImage
            src={currentImage}
            alt={`${productName} — view ${activeIndex + 1}`}
            loading="eager"
            wrapperClassName="h-full w-full"
            className="h-full w-full object-contain p-8 transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Open full-size image viewer"
          className="absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200/90 bg-white/90 text-zinc-700 shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
        >
          <Expand className="h-4 w-4" aria-hidden="true" />
        </button>

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200/80 bg-white/90 text-zinc-700 shadow-sm backdrop-blur-md transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200/80 bg-white/90 text-zinc-700 shadow-sm backdrop-blur-md transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {safeImages.length > 1 ? (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {safeImages.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-current={active ? 'true' : undefined}
                className={`overflow-hidden rounded-xl border bg-zinc-100/70 p-1.5 transition-all dark:bg-zinc-900 ${
                  active
                    ? 'border-zinc-950 ring-2 ring-zinc-950/15 dark:border-white dark:ring-white/20'
                    : 'border-zinc-200 opacity-70 hover:opacity-100 dark:border-zinc-800'
                }`}
              >
                <SmartImage
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  wrapperClassName="aspect-square w-full"
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={productName}
        size="lg"
      >
        <div className="overflow-hidden rounded-2xl bg-zinc-100/70 p-6 dark:bg-zinc-950">
          <SmartImage
            src={currentImage}
            alt={productName}
            wrapperClassName="aspect-square w-full"
            className="h-full w-full object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
