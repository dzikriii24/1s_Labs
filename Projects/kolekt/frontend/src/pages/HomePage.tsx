import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Package } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { HeroBanner } from '../components/HeroBanner';
import { SectionHeader } from '../components/SectionHeader';
import { ProductGrid } from '../components/ProductGrid';
import { ClubCard } from '../components/ClubCard';
import { CollectionCard } from '../components/CollectionCard';
import { CategoryCard } from '../components/CategoryCard';
import { BrandCard } from '../components/BrandCard';
import { SafeImage } from '../components/SafeImage';
import { ClubGridSkeleton, ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { HomePayload, ProductSummary } from '../types/catalog';
import type { HomepageSection } from '../admin/types';

function DynamicProductSectionGrid({ sec, fallbackProducts }: { sec: HomepageSection; fallbackProducts: ProductSummary[] }) {
  const needsRemote = ['by_category', 'by_brand', 'by_collection', 'random', 'all'].includes(sec.source);
  const [items, setItems] = useState<ProductSummary[]>(fallbackProducts);
  const [busy, setBusy] = useState(needsRemote);

  useEffect(() => {
    if (!needsRemote) {
      setItems(fallbackProducts.slice(0, sec.item_limit || 8));
      setBusy(false);
      return;
    }
    const ctrl = new AbortController();
    const slug = String(sec.settings?.filter_slug || '').trim();
    const params: Record<string, string | number | undefined> = {
      limit: sec.item_limit || 8,
      sort: sec.source === 'random' ? 'random' : 'newest',
    };
    if (sec.source === 'by_category' && slug) params.category = slug;
    if (sec.source === 'by_brand' && slug) params.brand = slug;
    if (sec.source === 'by_collection' && slug) params.collection = slug;

    setBusy(true);
    catalogApi
      .getProducts(params, ctrl.signal)
      .then((res) => setItems(res.products))
      .catch(() => setItems([]))
      .finally(() => setBusy(false));
    return () => ctrl.abort();
  }, [needsRemote, sec.source, sec.item_limit, sec.settings, fallbackProducts]);

  if (busy) return <ProductGridSkeleton count={4} />;
  if (items.length === 0) return null;
  return <ProductGrid products={items} columns={sec.layout === 'grid-3' ? 3 : 4} />;
}

const DEFAULT_HOME_SECTIONS: HomepageSection[] = [
  { id: 'hero-banner', type: 'hero_banner', name: 'Hero Banner', enabled: true, show_heading: false, title: '', subtitle: '', description: '', cta_label: '', cta_url: '/products', show_cta: false, source: 'banners', layout: 'carousel', item_limit: 5, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
  { id: 'featured-jerseys', type: 'featured_products', name: 'Featured Jerseys', enabled: true, show_heading: true, title: 'Featured Jerseys', subtitle: 'Curated highlights from our verified football jersey catalog.', description: '', cta_label: 'View all products', cta_url: '/products', show_cta: true, source: 'featured', layout: 'grid-4', item_limit: 8, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
  { id: 'explore-clubs', type: 'club_grid', name: 'Explore Your Favorite Clubs', enabled: true, show_heading: true, title: 'Explore Your Favorite Clubs', subtitle: 'Browse jersey archives by iconic international football clubs.', description: '', cta_label: 'All clubs', cta_url: '/clubs?type=club', show_cta: true, source: 'clubs', layout: 'grid-7', item_limit: 14, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: { entity_type: 'club', compact: true } },
  { id: 'popular-collections', type: 'collection_grid', name: 'Popular Collections', enabled: true, show_heading: true, title: 'Popular Collections', subtitle: 'Discover jerseys organized by matchday role and archival era.', description: '', cta_label: 'All collections', cta_url: '/collections', show_cta: true, source: 'collections', layout: 'grid-4', item_limit: 4, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
  { id: 'recent-jerseys', type: 'latest_products', name: 'Recently Added Jerseys', enabled: true, show_heading: true, title: 'Recently Added Jerseys', subtitle: 'The latest verified additions published to the KOLEKT catalog.', description: '', cta_label: 'See newest', cta_url: '/products?sort=newest', show_cta: true, source: 'recent', layout: 'grid-4', item_limit: 8, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
  { id: 'national-teams', type: 'club_grid', name: 'National Teams', enabled: true, show_heading: true, title: 'National Teams', subtitle: 'International football federations and tournament heritage kits.', description: '', cta_label: 'All national teams', cta_url: '/clubs?type=national_team', show_cta: true, source: 'national_teams', layout: 'grid-9', item_limit: 9, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: { entity_type: 'national_team', compact: true } },
  { id: 'categories', type: 'category_grid', name: 'Categories', enabled: true, show_heading: true, title: 'Categories', subtitle: 'Structured for football jerseys today and built to scale across physical product categories.', description: '', cta_label: 'All categories', cta_url: '/categories', show_cta: true, source: 'categories', layout: 'grid-4', item_limit: 4, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
  { id: 'brands', type: 'brand_grid', name: 'Brands & Manufacturers', enabled: true, show_heading: true, title: 'Brands & Manufacturers', subtitle: 'Explore products by kit maker and brand directory.', description: '', cta_label: 'All brands', cta_url: '/brands', show_cta: true, source: 'brands', layout: 'grid-5', item_limit: 5, bg_style: 'default', desktop_visible: true, mobile_visible: true, settings: {} },
];

export function HomePage() {
  const { homepageSections, features, seo, pages, studioBanners } = useCms();
  const homePageMeta = pages.home;

  useSeo({
    title: homePageMeta?.seo_title || seo.default_title || 'KOLEKT — Your Club. Your Colors.',
    description:
      homePageMeta?.seo_description ||
      seo.meta_description ||
      'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
  });

  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getHome(controller.signal)
      .then((res) => setData(res))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load catalog.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (error && !data) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const sections = homepageSections && homepageSections.length > 0 ? homepageSections : DEFAULT_HOME_SECTIONS;

  const renderSection = (sec: HomepageSection, isFirstContentAfterHero: boolean) => {
    if (!sec.enabled) return null;

    // Respect master feature flags cleanly (no empty wrappers)
    if (sec.type === 'hero_banner' && features.hero_banner_enabled === false) return null;
    if (sec.type === 'featured_products' && features.featured_products_enabled === false) return null;
    if (sec.type === 'latest_products' && features.recent_products_enabled === false) return null;
    if ((sec.type === 'image_banner' || sec.type === 'promo_cta') && features.promo_banner_enabled === false) return null;
    if (sec.type === 'club_grid' && features.clubs_directory_enabled === false) return null;
    if (sec.type === 'brand_grid' && features.brands_directory_enabled === false) return null;
    if (sec.type === 'category_grid' && features.categories_directory_enabled === false) return null;
    if (sec.type === 'collection_grid' && features.collections_directory_enabled === false) return null;

    const visibilityClass =
      !sec.desktop_visible && !sec.mobile_visible
        ? 'hidden'
        : !sec.desktop_visible
          ? 'md:hidden'
          : !sec.mobile_visible
            ? 'hidden md:block'
            : '';

    if (sec.type === 'hero_banner') {
      return (
        <div key={sec.id} className={visibilityClass}>
          <HeroBanner
            settings={data?.settings ?? {}}
            slides={studioBanners && studioBanners.length > 0 ? studioBanners : data?.banners}
          />
        </div>
      );
    }

    const ptClass = isFirstContentAfterHero ? 'pt-14 sm:pt-20' : 'pt-16 sm:pt-20';
    const bgWrapClass =
      sec.bg_style === 'subtle'
        ? 'mt-16 bg-[#F8F8F8] py-14 sm:py-16 border-y border-[#EAEAEA]'
        : sec.bg_style === 'dark'
          ? 'mt-16 bg-[#171717] py-14 sm:py-16 text-white'
          : ptClass;

    const wrapInner = (content: React.ReactNode) => (
      <section key={sec.id} className={`${bgWrapClass} ${visibilityClass}`}>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">{content}</div>
      </section>
    );

    const header = sec.show_heading !== false && (sec.title || sec.subtitle) && (
      <SectionHeader
        title={sec.title}
        subtitle={sec.subtitle || undefined}
        viewAllTo={sec.show_cta && sec.cta_url ? sec.cta_url : undefined}
        viewAllLabel={sec.cta_label || 'View all'}
      />
    );

    if (sec.type === 'featured_products') {
      const items = (data?.featured_products ?? []).slice(0, sec.item_limit || 8);
      return wrapInner(
        <>
          {header}
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : items.length > 0 ? (
            <ProductGrid products={items} columns={sec.layout === 'grid-3' ? 3 : 4} />
          ) : (
            <EmptyState
              compact
              icon={<Package className="h-5 w-5 stroke-[1.5]" />}
              title="Catalog highlights coming soon"
              description="Featured products will appear here once published."
              actionLabel="Browse Catalog"
              actionTo="/products"
            />
          )}
        </>
      );
    }

    if (sec.type === 'latest_products' || sec.type === 'product_grid') {
      const pool = sec.source === 'featured' ? (data?.featured_products ?? []) : (data?.recent_products ?? []);
      const needsRemote = ['by_category', 'by_brand', 'by_collection', 'random', 'all'].includes(sec.source);
      if (!loading && !needsRemote && pool.length === 0) return null;
      return wrapInner(
        <>
          {header}
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <DynamicProductSectionGrid sec={sec} fallbackProducts={pool} />
          )}
        </>
      );
    }

    if (sec.type === 'club_grid') {
      const isNational = sec.source === 'national_teams' || sec.settings?.entity_type === 'national_team';
      const items = (isNational ? (data?.national_teams ?? []) : (data?.clubs ?? [])).slice(0, sec.item_limit || (isNational ? 9 : 14));
      if (!loading && items.length === 0) return null;
      const gridCols =
        sec.layout === 'grid-9'
          ? 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9'
          : sec.layout === 'grid-6'
            ? 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
            : 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7';

      return wrapInner(
        <>
          {header}
          {loading ? (
            <ClubGridSkeleton count={isNational ? 9 : 14} />
          ) : (
            <div className={`grid ${gridCols}`}>
              {items.map((club) => (
                <ClubCard key={club.id} club={club} compact={sec.settings?.compact !== false} />
              ))}
            </div>
          )}
        </>
      );
    }

    if (sec.type === 'collection_grid') {
      const typeFilter = String(sec.settings?.collection_type || '').trim();
      const rawCollections = data?.collections ?? [];
      const filteredCols = typeFilter
        ? rawCollections.filter((c) => (c.collection_type || 'curated') === typeFilter)
        : sec.id === 'popular-collections'
          ? rawCollections.filter((c) => (c.collection_type || 'curated') === 'curated')
          : rawCollections;
      const items = filteredCols.slice(0, sec.item_limit || 4);
      if (!loading && items.length === 0) return null;
      return wrapInner(
        <>
          {header}
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : sec.layout === 'logo_grid' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
              {items.map((col) => (
                <Link
                  key={col.id}
                  to={`/collections/${col.slug}`}
                  className="group flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-center transition-colors hover:border-[#171717]"
                >
                  <div className="flex h-12 w-12 items-center justify-center">
                    <SafeImage
                      src={col.logo_url || col.image_url || undefined}
                      alt={col.name}
                      fallbackLabel={col.short_name || col.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <p className="mt-2 truncate w-full text-xs font-medium text-[#171717]">{col.short_name || col.name}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((col) => (
                <CollectionCard key={col.id} collection={col} />
              ))}
            </div>
          )}
        </>
      );
    }

    if (sec.type === 'category_grid') {
      const items = (data?.categories ?? []).slice(0, sec.item_limit || 4);
      if (!loading && items.length === 0) return null;
      return wrapInner(
        <>
          {header}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </>
      );
    }

    if (sec.type === 'brand_grid') {
      const items = (data?.brands ?? []).slice(0, sec.item_limit || 5);
      if (!loading && items.length === 0) return null;
      return wrapInner(
        <>
          {header}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {items.map((b) => (
              <BrandCard key={b.id} brand={b} />
            ))}
          </div>
        </>
      );
    }

    if (sec.type === 'image_banner') {
      const imgUrl = String(sec.settings?.image_url || '/images/banner-heritage.jpg');
      return wrapInner(
        <div className="relative overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#171717]">
          <div className="aspect-[21/7] min-h-[220px] w-full">
            <SafeImage src={imgUrl} alt={sec.title} fallbackVariant="banner" className="h-full w-full object-cover" />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-8 py-8 text-white sm:px-12">
            {sec.title && <h2 className="max-w-lg text-2xl font-bold tracking-tight sm:text-3xl">{sec.title}</h2>}
            {sec.subtitle && <p className="mt-2 max-w-md text-sm text-white/85">{sec.subtitle}</p>}
            {sec.show_cta && sec.cta_label && sec.cta_url && (
              <Link to={sec.cta_url} className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#171717]">
                {sec.cta_label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      );
    }

    if (sec.type === 'text_content') {
      return wrapInner(
        <div className="max-w-3xl">
          {sec.title && <h2 className="text-2xl font-bold tracking-tight">{sec.title}</h2>}
          {sec.subtitle && <p className="mt-2 text-sm opacity-75">{sec.subtitle}</p>}
          {sec.description && <p className="mt-4 text-sm leading-relaxed opacity-85">{sec.description}</p>}
        </div>
      );
    }

    if (sec.type === 'image_and_text') {
      const imgUrl = String(sec.settings?.image_url || '/images/banner-studio-rack.jpg');
      return wrapInner(
        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {sec.subtitle && <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">{sec.subtitle}</p>}
            {sec.title && <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">{sec.title}</h2>}
            {sec.description && <p className="mt-3 text-sm leading-relaxed text-[#525252]">{sec.description}</p>}
            {sec.show_cta && sec.cta_label && sec.cta_url && (
              <Link to={sec.cta_url} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-xs font-medium text-white">
                {sec.cta_label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
          <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#EAEAEA] bg-white lg:col-span-6">
            <SafeImage src={imgUrl} alt={sec.title} fallbackVariant="banner" className="h-full w-full object-cover" />
          </div>
        </div>
      );
    }

    if (sec.type === 'promo_cta') {
      return wrapInner(
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#171717] bg-[#171717] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div>
            {sec.subtitle && <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">{sec.subtitle}</p>}
            {sec.title && <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">{sec.title}</h2>}
            {sec.description && <p className="mt-1.5 max-w-xl text-sm text-white/75">{sec.description}</p>}
          </div>
          {sec.show_cta && sec.cta_label && sec.cta_url && (
            <Link to={sec.cta_url} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#EAEAEA]">
              {sec.cta_label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      );
    }

    if (sec.type === 'faq') {
      const faqItems = Array.isArray(sec.settings?.items) ? (sec.settings.items as { q: string; a: string }[]) : [];
      if (faqItems.length === 0) return null;
      return wrapInner(
        <>
          {header}
          <div className="divide-y divide-[#EAEAEA] rounded-2xl border border-[#EAEAEA] bg-white">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#171717]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#737373] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <p className="mt-2.5 text-xs leading-relaxed text-[#525252]">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </>
      );
    }

    if (sec.type === 'custom_links') {
      const links = Array.isArray(sec.settings?.links) ? (sec.settings.links as { label: string; url: string }[]) : [];
      if (links.length === 0) return null;
      return wrapInner(
        <>
          {header}
          <div className="flex flex-wrap gap-3">
            {links.map((lnk, idx) => (
              <Link
                key={idx}
                to={lnk.url}
                className="inline-flex items-center gap-2 rounded-xl border border-[#EAEAEA] bg-white px-4 py-2.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                {lnk.label}
                <ArrowRight className="h-3.5 w-3.5 text-[#737373]" />
              </Link>
            ))}
          </div>
        </>
      );
    }

    return null;
  };

  let firstAfterHeroUsed = false;

  return (
    <div className="pb-20">
      {sections.map((sec) => {
        if (!sec.enabled) return null;
        const isFirst = sec.type !== 'hero_banner' && !firstAfterHeroUsed;
        if (isFirst) firstAfterHeroUsed = true;
        return renderSection(sec, isFirst);
      })}
    </div>
  );
}
