import { useState } from 'react';
import fallbackImg from '../../assets/product-fallback.svg';

export default function SmartImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  loading = 'lazy',
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const effectiveSrc = !src || hasError ? fallbackImg : src;

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {!loaded && !hasError ? (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0"
        />
      ) : null}
      <img
        src={effectiveSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setHasError(true);
          setLoaded(true);
        }}
        className={`transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
        {...props}
      />
    </div>
  );
}
