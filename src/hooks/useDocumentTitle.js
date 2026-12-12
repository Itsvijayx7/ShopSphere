import { useEffect } from 'react';

export function useDocumentTitle(title, description) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ShopSphere` : 'ShopSphere — Curated Modern Goods';
    document.title = fullTitle;

    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', description);
      }
    }
  }, [title, description]);
}
