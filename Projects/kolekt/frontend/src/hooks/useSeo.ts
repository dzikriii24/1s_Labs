import { useEffect } from 'react';

interface SeoOptions {
  title: string;
  description?: string;
}

export function useSeo({ title, description }: SeoOptions) {
  useEffect(() => {
    const fullTitle = title.includes('KOLEKT') ? title : `${title} — KOLEKT`;
    document.title = fullTitle;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);
  }, [title, description]);
}

