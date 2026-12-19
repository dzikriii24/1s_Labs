import { useEffect } from 'react';
import { useCms } from '../contexts/SettingsContext';

interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  jsonLd?: Record<string, unknown> | null;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useSeo({ title, description, image, jsonLd }: SeoOptions) {
  const { seo, identity } = useCms();

  useEffect(() => {
    const siteName = identity.site_name || 'KOLEKT';
    const template = seo.title_template || `%s — ${siteName}`;
    const fullTitle = title.includes(siteName) ? title : template.replace('%s', title);
    const metaDesc = description || seo.meta_description;
    const ogImage = image || seo.og_image || identity.og_image_url;

    document.title = fullTitle;

    if (metaDesc) {
      setMeta('name', 'description', metaDesc);
      setMeta('property', 'og:description', metaDesc);
    }
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:site_name', siteName);
    if (ogImage) setMeta('property', 'og:image', ogImage);
    if (seo.robots) setMeta('name', 'robots', seo.robots);

    // Canonical URL
    if (seo.canonical_base_url) {
      const base = seo.canonical_base_url.replace(/\/+$/, '');
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', `${base}${window.location.pathname}`);
    }

    // Optional JSON-LD Structured Data
    const existingScript = document.getElementById('kolekt-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLd && seo.product_json_ld_enabled !== false) {
      const script = document.createElement('script');
      script.id = 'kolekt-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('kolekt-jsonld');
      if (s) s.remove();
    };
  }, [title, description, image, jsonLd, seo, identity]);
}
