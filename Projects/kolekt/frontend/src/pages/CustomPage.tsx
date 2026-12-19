import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { SafeImage } from '../components/SafeImage';
import { PageLoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import type { PublicPageMeta } from '../types/catalog';

export function CustomPage() {
  const { slug = '' } = useParams();
  const [page, setPage] = useState<PublicPageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useSeo({
    title: page ? (page.seo_title || page.title) : 'Page',
    description: page?.seo_description || page?.description || undefined,
    image: page?.og_image_url || page?.cover_image_url || undefined,
  });

  const load = useCallback(() => {
    if (!slug) return () => {};
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    catalogApi
      .getPage(slug, controller.signal)
      .then((res) => setPage(res.page))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (loading) return <PageLoadingState />;

  if (notFound || !page) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Page not found"
          description="This informational page does not exist or is currently unpublished."
          actionLabel="Return to Homepage"
          actionTo="/"
        />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="mb-8 border-b border-[#EAEAEA] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">{page.title}</h1>
        {page.description && (
          <p className="mt-3 text-base leading-relaxed text-[#525252]">{page.description}</p>
        )}
      </header>

      {page.cover_image_url && (
        <div className="mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
          <SafeImage src={page.cover_image_url} alt={page.title} fallbackVariant="banner" className="h-full w-full object-cover" />
        </div>
      )}

      {page.content_html && (
        <div
          className="space-y-4 text-sm leading-relaxed text-[#525252] [&_a]:font-medium [&_a]:text-[#171717] [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#171717] [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#171717] [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: page.content_html }}
        />
      )}
    </article>
  );
}
