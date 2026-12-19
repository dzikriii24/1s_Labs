import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronRight, Eye, EyeOff, MessageCircle, Ruler, Settings2, Share2, ShieldCheck } from 'lucide-react';
import { CmsOverrideProvider, useCms } from '../../contexts/SettingsContext';
import { HeroBanner } from '../../components/HeroBanner';
import { SectionHeader } from '../../components/SectionHeader';
import { ProductGrid } from '../../components/ProductGrid';
import { ClubCard } from '../../components/ClubCard';
import { CollectionCard } from '../../components/CollectionCard';
import { CategoryCard } from '../../components/CategoryCard';
import { BrandCard } from '../../components/BrandCard';
import { SafeImage } from '../../components/SafeImage';
import { SizeChartCard } from '../../components/SizeChartCard';
import { Footer } from '../../components/Footer';
import { formatPrice } from '../../utils/format';
import type { HomePayload, ProductDetail, PublicNavItem } from '../../types/catalog';
import type {
  AdminBannerRecord,
  AdminNavItem,
  AdminPageRecord,
  CmsBannerSettings,
  CmsNavbarConfig,
  HomepageSection,
  ProductDetailConfig,
} from '../types';

export type StudioTarget =
  | { kind: 'navbar'; itemId?: number }
  | { kind: 'banner'; bannerId?: number }
  | { kind: 'section'; sectionId: string }
  | { kind: 'page'; pageSlug: string }
  | { kind: 'product_detail' }
  | { kind: 'footer' }
  | { kind: 'media'; assetId?: number };

export type StudioPageKey =
  | 'home'
  | 'products'
  | 'product-detail'
  | 'about'
  | 'contact'
  | string;

interface StudioCanvasProps {
  activePageKey: StudioPageKey;
  viewport: 'desktop' | 'tablet' | 'mobile';
  zoomMode: 'fit' | 'actual';
  target: StudioTarget | null;
  onSelectTarget: (t: StudioTarget) => void;
  homeData: HomePayload | null;
  sampleProduct: ProductDetail | null;
  navItems: AdminNavItem[];
  navbarConfig: CmsNavbarConfig;
  banners: AdminBannerRecord[];
  bannerSettings: CmsBannerSettings;
  sections: HomepageSection[];
  pages: AdminPageRecord[];
  pdConfig: ProductDetailConfig;
  onMoveSection: (from: number, to: number) => void;
  onToggleSection: (id: string) => void;
}

function buildPublicNavTree(items: AdminNavItem[]): PublicNavItem[] {
  const active = items.filter((i) => i.is_active);
  const byId = new Map<number, PublicNavItem>();
  for (const r of active) {
    byId.set(r.id, {
      id: r.id,
      parent_id: r.parent_id,
      column_group: r.column_group,
      label: r.label,
      url: r.url,
      target_type: r.target_type,
      is_external: r.is_external,
      open_new_tab: r.open_new_tab,
      icon: r.icon,
      dropdown_type: r.dropdown_type,
      sort_order: r.sort_order,
      children: [],
    });
  }
  const roots: PublicNavItem[] = [];
  for (const node of byId.values()) {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

function BlockWrapper({
  label,
  selected,
  dimmed,
  onSelect,
  controls,
  children,
}: {
  label: string;
  selected: boolean;
  dimmed?: boolean;
  onSelect: () => void;
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`group/blk relative cursor-pointer transition-all ${
        selected
          ? 'ring-2 ring-[#171717] ring-inset'
          : 'hover:ring-1 hover:ring-[#171717]/40 hover:ring-inset'
      } ${dimmed ? 'opacity-45' : ''}`}
    >
      <div
        className={`absolute left-3 top-2 z-30 flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium shadow-sm transition-opacity ${
          selected
            ? 'bg-[#171717] text-white opacity-100'
            : 'bg-[#171717]/90 text-white opacity-0 group-hover/blk:opacity-100'
        }`}
      >
        <span>{label}</span>
        {controls && <span className="ml-1 flex items-center gap-0.5 border-l border-white/25 pl-1">{controls}</span>}
      </div>
      {children}
    </div>
  );
}

export function StudioCanvas({
  activePageKey,
  viewport,
  zoomMode,
  target,
  onSelectTarget,
  homeData,
  sampleProduct,
  navItems,
  navbarConfig,
  banners,
  bannerSettings,
  sections,
  pages,
  pdConfig,
  onMoveSection,
  onToggleSection,
}: StudioCanvasProps) {
  const baseCms = useCms();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const innerCanvasRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [containerWidth, setContainerWidth] = useState(960);
  const [containerHeight, setContainerHeight] = useState(720);
  const [canvasHeight, setCanvasHeight] = useState(900);

  const isDeviceFrame = viewport === 'mobile' || viewport === 'tablet';
  const targetLogicalWidth = viewport === 'mobile' ? 390 : viewport === 'tablet' ? 768 : 1280;

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
        setContainerHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (isDeviceFrame) return;
    const el = innerCanvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setCanvasHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isDeviceFrame, activePageKey, viewport, sections, pages, banners]);

  const availableWidth = Math.max(280, containerWidth - 32);
  const scale =
    zoomMode === 'fit' && availableWidth < targetLogicalWidth
      ? Math.max(0.32, availableWidth / targetLogicalWidth)
      : 1;

  const publicNavTree = useMemo(() => buildPublicNavTree(navItems), [navItems]);

  const previewPagesMap = useMemo(() => {
    const map = { ...baseCms.pages };
    for (const p of pages) {
      map[p.slug] = {
        id: p.id,
        title: p.title,
        slug: p.slug,
        nav_label: p.nav_label,
        description: p.description,
        content_html: p.content_html,
        cover_image_url: p.cover_image_url,
        layout_settings: p.layout_settings || {},
        seo_title: p.seo_title,
        seo_description: p.seo_description,
        og_image_url: p.og_image_url,
        status: p.status,
        is_system: p.is_system,
        is_active: p.is_active,
      };
    }
    return map;
  }, [baseCms.pages, pages]);

  const activeSlides = useMemo(
    () =>
      banners
        .filter((b) => b.is_active || (target?.kind === 'banner' && target.bannerId === b.id))
        .map((b) => ({
          id: b.id,
          eyebrow: b.eyebrow,
          headline: b.headline,
          description: b.description,
          image_url: b.image_url,
          mobile_image_url: b.mobile_image_url,
          link_url: b.link_url,
          cta_label: b.cta_label,
          show_overlay: b.show_overlay,
          text_align: b.text_align,
          overlay_opacity: b.overlay_opacity,
          banner_height: b.banner_height,
          image_position: b.image_position,
          sort_order: b.sort_order,
        })),
    [banners, target]
  );

  const selectedBannerFirst = useMemo(
    () =>
      target?.kind === 'banner' && target.bannerId
        ? [
            ...activeSlides.filter((s) => s.id === target.bannerId),
            ...activeSlides.filter((s) => s.id !== target.bannerId),
          ]
        : activeSlides,
    [activeSlides, target]
  );

  const syncIframe = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'KOLEKT_STUDIO_SYNC',
        payload: {
          navbar: navbarConfig,
          bannerSettings,
          homepageSections: sections,
          productDetailSettings: pdConfig,
          navbarItems: publicNavTree,
          studioBanners: selectedBannerFirst,
          pages: previewPagesMap,
        },
      },
      window.location.origin
    );
  }, [navbarConfig, bannerSettings, sections, pdConfig, publicNavTree, selectedBannerFirst, previewPagesMap]);

  useEffect(() => {
    if (!isDeviceFrame) return;
    syncIframe();
  }, [isDeviceFrame, syncIframe]);

  useEffect(() => {
    if (!isDeviceFrame) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'KOLEKT_STUDIO_READY') {
        syncIframe();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isDeviceFrame, syncIframe]);

  const iframeUrl = useMemo(() => {
    if (activePageKey === 'home') return '/?preview=1';
    if (activePageKey === 'product-detail') {
      return sampleProduct ? `/product/${sampleProduct.slug}?preview=1` : '/products?preview=1';
    }
    const pageRec = pages.find((p) => p.slug === activePageKey);
    if (pageRec && !pageRec.is_system) return `/page/${pageRec.slug}?preview=1`;
    return `/${activePageKey}?preview=1`;
  }, [activePageKey, pages, sampleProduct]);

  if (isDeviceFrame) {
    const frameLogicalHeight = Math.max(660, Math.round((containerHeight - 56) / scale));
    return (
      <div
        ref={scrollContainerRef}
        className="flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-auto bg-[#EFEFEF] p-4"
      >
        <div className="mb-2.5 flex items-center gap-2 text-[11px] font-medium text-[#737373]">
          <span className="rounded-full border border-[#DCDCDC] bg-white px-2.5 py-0.5 text-[#171717]">
            {viewport === 'mobile' ? 'Mobile 390px (Live Responsive)' : 'Tablet 768px (Live Responsive)'}
          </span>
          <span>Scroll &amp; tap menu directly inside device</span>
        </div>
        <div
          className="overflow-hidden rounded-[24px] border-[6px] border-[#171717] bg-white shadow-xl"
          style={{
            width: `${Math.round(targetLogicalWidth * scale) + 12}px`,
            height: `${Math.round(frameLogicalHeight * scale) + 12}px`,
          }}
        >
          <iframe
            ref={iframeRef}
            key={iframeUrl}
            src={iframeUrl}
            title={`KOLEKT ${viewport} live preview`}
            onLoad={syncIframe}
            className="border-0 bg-white"
            style={{
              width: `${targetLogicalWidth}px`,
              height: `${frameLogicalHeight}px`,
              transform: scale < 1 ? `scale(${scale})` : undefined,
              transformOrigin: 'top left',
            }}
          />
        </div>
      </div>
    );
  }

  const activePageRecord = pages.find((p) => p.slug === activePageKey);

  const renderHomeSectionContent = (sec: HomepageSection) => {
    if (sec.type === 'hero_banner') {
      return <HeroBanner settings={homeData?.settings ?? {}} slides={selectedBannerFirst} />;
    }

    const header = sec.show_heading !== false && (sec.title || sec.subtitle) && (
      <SectionHeader
        title={sec.title}
        subtitle={sec.subtitle || undefined}
        viewAllTo={sec.show_cta && sec.cta_url ? sec.cta_url : undefined}
        viewAllLabel={sec.cta_label || 'View all'}
      />
    );

    const wrap = (inner: ReactNode) => (
      <section
        className={
          sec.bg_style === 'subtle'
            ? 'border-y border-[#EAEAEA] bg-[#F8F8F8] py-14'
            : sec.bg_style === 'dark'
              ? 'bg-[#171717] py-14 text-white'
              : 'py-10'
        }
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">{inner}</div>
      </section>
    );

    if (sec.type === 'featured_products' || sec.type === 'latest_products' || sec.type === 'product_grid') {
      const pool = sec.source === 'featured' || sec.type === 'featured_products'
        ? (homeData?.featured_products ?? [])
        : (homeData?.recent_products ?? []);
      const items = pool.slice(0, sec.item_limit || 8);
      return wrap(
        <>
          {header}
          <ProductGrid products={items} columns={sec.layout === 'grid-3' ? 3 : 4} />
        </>
      );
    }

    if (sec.type === 'club_grid') {
      const isNat = sec.source === 'national_teams' || sec.settings?.entity_type === 'national_team';
      const items = (isNat ? (homeData?.national_teams ?? []) : (homeData?.clubs ?? [])).slice(
        0,
        sec.item_limit || (isNat ? 9 : 14)
      );
      const gridCols =
        sec.layout === 'grid-9'
          ? 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9'
          : sec.layout === 'grid-6'
            ? 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
            : 'grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7';
      return wrap(
        <>
          {header}
          <div className={`grid ${gridCols}`}>
            {items.map((club) => (
              <ClubCard key={club.id} club={club} compact={sec.settings?.compact !== false} />
            ))}
          </div>
        </>
      );
    }

    if (sec.type === 'collection_grid') {
      const items = (homeData?.collections ?? []).slice(0, sec.item_limit || 4);
      return wrap(
        <>
          {header}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((c) => (
              <CollectionCard key={c.id} collection={c} />
            ))}
          </div>
        </>
      );
    }

    if (sec.type === 'category_grid') {
      const items = (homeData?.categories ?? []).slice(0, sec.item_limit || 4);
      return wrap(
        <>
          {header}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        </>
      );
    }

    if (sec.type === 'brand_grid') {
      const items = (homeData?.brands ?? []).slice(0, sec.item_limit || 5);
      return wrap(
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

    if (sec.type === 'promo_cta') {
      return wrap(
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#171717] bg-[#171717] px-6 py-8 text-white sm:flex-row sm:items-center">
          <div>
            {sec.subtitle && <p className="text-[11px] uppercase tracking-wider text-white/60">{sec.subtitle}</p>}
            <h2 className="mt-1 text-xl font-bold">{sec.title}</h2>
            {sec.description && <p className="mt-1 text-sm text-white/75">{sec.description}</p>}
          </div>
          {sec.show_cta && sec.cta_label && (
            <span className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#171717]">{sec.cta_label}</span>
          )}
        </div>
      );
    }

    if (sec.type === 'image_and_text') {
      return wrap(
        <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {sec.subtitle && <p className="text-[11px] uppercase tracking-wider text-[#737373]">{sec.subtitle}</p>}
            <h2 className="mt-1 text-2xl font-bold text-[#171717]">{sec.title}</h2>
            {sec.description && <p className="mt-2 text-sm text-[#525252]">{sec.description}</p>}
          </div>
          <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#EAEAEA] bg-white lg:col-span-6">
            <SafeImage src={String(sec.settings?.image_url || '/images/banner-studio-rack.jpg')} alt={sec.title} className="h-full w-full object-cover" />
          </div>
        </div>
      );
    }

    return wrap(
      <div>
        <h2 className="text-xl font-bold">{sec.title || sec.name}</h2>
        {sec.subtitle && <p className="mt-1 text-sm text-[#737373]">{sec.subtitle}</p>}
        {sec.description && <p className="mt-3 text-sm text-[#525252]">{sec.description}</p>}
      </div>
    );
  };

  const renderCanvasBody = () => {
    // 1. Homepage Canvas
    if (activePageKey === 'home') {
      return (
        <div className="pb-12">
          {sections.map((sec, idx) => {
            const isHero = sec.type === 'hero_banner';
            const isSelected =
              (target?.kind === 'section' && target.sectionId === sec.id) ||
              (isHero && target?.kind === 'banner');
            return (
              <BlockWrapper
                key={sec.id}
                label={isHero ? 'Hero Banner' : sec.name}
                selected={Boolean(isSelected)}
                dimmed={!sec.enabled}
                onSelect={() =>
                  onSelectTarget(
                    isHero ? { kind: 'banner', bannerId: banners[0]?.id } : { kind: 'section', sectionId: sec.id }
                  )
                }
                controls={
                  <>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSection(idx, idx - 1);
                      }}
                      title="Move up"
                      className="rounded p-0.5 hover:bg-white/20 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx >= sections.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSection(idx, idx + 1);
                      }}
                      title="Move down"
                      className="rounded p-0.5 hover:bg-white/20 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSection(sec.id);
                      }}
                      title={sec.enabled ? 'Hide section' : 'Show section'}
                      className="rounded p-0.5 hover:bg-white/20"
                    >
                      {sec.enabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTarget({ kind: 'section', sectionId: sec.id });
                      }}
                      title="Section settings"
                      className="rounded p-0.5 hover:bg-white/20"
                    >
                      <Settings2 className="h-3 w-3" />
                    </button>
                  </>
                }
              >
                {renderHomeSectionContent(sec)}
              </BlockWrapper>
            );
          })}
        </div>
      );
    }

    // 2. Product Detail Visual Canvas
    if (activePageKey === 'product-detail') {
      const p = sampleProduct;
      const priceLabel = p ? formatPrice(p.price, p.currency) : 'Rp 1.299.000';
      return (
        <BlockWrapper
          label="Product Detail Layout (/product/:slug)"
          selected={target?.kind === 'product_detail'}
          onSelect={() => onSelectTarget({ kind: 'product_detail' })}
        >
          <div className="mx-auto max-w-[1280px] px-6 py-8">
            {pdConfig.show_breadcrumbs && (
              <div className="mb-6 flex items-center gap-1.5 text-xs text-[#737373]">
                <span>Home</span>
                <ChevronRight className="h-3 w-3" />
                <span>{p?.category?.name || 'Football Jerseys'}</span>
                <ChevronRight className="h-3 w-3" />
                <span className="font-medium text-[#171717]">{p?.name || 'Sample Jersey'}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
                  {p?.images?.[0]?.image_url && (
                    <SafeImage src={p.images[0].image_url} alt={p.name} className="h-full w-full object-cover" />
                  )}
                </div>
                {pdConfig.show_image_attribution && (
                  <p className="mt-2 text-[11px] text-[#737373]">
                    Image: {p?.images?.[0]?.attribution || 'Official Brand Press'}
                  </p>
                )}
                {pdConfig.show_size_chart && (
                  <SizeChartCard sizeChart={p?.size_chart} selectedSize="M" />
                )}
              </div>

              <div className="lg:col-span-6">
                <div className="flex flex-wrap gap-2 text-xs text-[#737373]">
                  {pdConfig.show_club && p?.club && <span>{p.club.name}</span>}
                  {pdConfig.show_brand && p?.brand && <span>· {p.brand.name}</span>}
                </div>
                <h1 className="mt-2 text-2xl font-bold text-[#171717]">{p?.name || 'Product Title'}</h1>
                {pdConfig.show_availability && (
                  <div className="mt-3 flex gap-2">
                    <span className="inline-flex items-center gap-1 rounded border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 py-1 text-xs text-[#525252]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {p?.authenticity_status || 'Official Replica'}
                    </span>
                    <span className="rounded border border-[#EAEAEA] px-2.5 py-1 text-xs text-[#525252]">
                      {p?.stock_status || 'Available'}
                    </span>
                  </div>
                )}
                {pdConfig.show_price && priceLabel && (
                  <p className="mt-4 text-2xl font-semibold text-[#171717]">{priceLabel}</p>
                )}
                {pdConfig.show_description && p?.description && (
                  <p className="mt-4 text-sm leading-relaxed text-[#525252]">{p.description}</p>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {pdConfig.show_whatsapp_button && (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-3 text-sm font-medium text-white">
                      <MessageCircle className="h-4 w-4" />
                      {pdConfig.whatsapp_cta_label || 'Order via WhatsApp'}
                    </span>
                  )}
                  {pdConfig.show_external_cta && (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] px-4 py-3 text-sm font-medium text-[#171717]">
                      Official Reference
                    </span>
                  )}
                  {pdConfig.show_share_button && (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] px-4 py-3 text-sm font-medium text-[#171717]">
                      <Share2 className="h-4 w-4" />
                      Share
                    </span>
                  )}
                </div>

                {pdConfig.show_specifications && (
                  <div className="mt-8 overflow-hidden rounded-xl border border-[#EAEAEA]">
                    <div className="border-b border-[#EAEAEA] bg-[#F8F8F8] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#171717]">
                      Specifications &amp; Details
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-[#EAEAEA] p-4 text-xs">
                      <div>
                        <span className="text-[#737373]">Season:</span>{' '}
                        <span className="font-medium text-[#171717]">{p?.season || '2024/2025'}</span>
                      </div>
                      <div className="pl-4">
                        <span className="text-[#737373]">Kit Type:</span>{' '}
                        <span className="font-medium text-[#171717]">{p?.product_type || 'Home Jersey'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {pdConfig.show_size_chart && (
                  <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[#737373]">
                    <Ruler className="h-3.5 w-3.5" />
                    Size chart shown beneath gallery
                  </p>
                )}
              </div>
            </div>
          </div>
        </BlockWrapper>
      );
    }

    // 3. About / Contact / Custom Page / Directory Visual Canvas
    const pMeta = activePageRecord;
    return (
      <BlockWrapper
        label={`Page: ${pMeta?.title || activePageKey}`}
        selected={target?.kind === 'page' && target.pageSlug === activePageKey}
        onSelect={() => onSelectTarget({ kind: 'page', pageSlug: activePageKey })}
      >
        <div className="mx-auto max-w-[1280px] px-6 py-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className={pMeta?.cover_image_url ? 'lg:col-span-6' : 'lg:col-span-10'}>
              {typeof pMeta?.layout_settings?.badge === 'string' && (
                <span className="inline-flex rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-[#525252]">
                  {pMeta.layout_settings.badge}
                </span>
              )}
              {typeof pMeta?.layout_settings?.eyebrow === 'string' && (
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
                  {pMeta.layout_settings.eyebrow}
                </p>
              )}
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#171717]">
                {pMeta?.title || activePageKey}
              </h1>
              {pMeta?.description && (
                <p className="mt-3 text-sm leading-relaxed text-[#525252]">{pMeta.description}</p>
              )}
            </div>
            {pMeta?.cover_image_url && (
              <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] lg:col-span-6">
                <SafeImage src={pMeta.cover_image_url} alt={pMeta.title} className="h-full w-full object-cover" />
              </div>
            )}
          </div>

          {pMeta?.content_html && (
            <div
              className="mt-8 max-w-3xl space-y-4 border-t border-[#EAEAEA] pt-8 text-sm leading-relaxed text-[#525252] [&_a]:underline [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#171717] [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-[#171717] [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: pMeta.content_html }}
            />
          )}

          {activePageKey === 'products' && homeData && (
            <div className="mt-8 border-t border-[#EAEAEA] pt-8">
              <ProductGrid products={homeData.recent_products.slice(0, 8)} />
            </div>
          )}

          {activePageKey === 'about' && (
            <div className="mt-8 grid grid-cols-2 gap-4 rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-5 text-xs sm:grid-cols-4">
              <div><p className="text-[#737373]">Stats Strip</p><p className="mt-1 font-semibold">{pMeta?.layout_settings?.show_stats !== false ? 'Visible' : 'Hidden'}</p></div>
              <div><p className="text-[#737373]">Principles</p><p className="mt-1 font-semibold">{pMeta?.layout_settings?.show_principles !== false ? 'Visible' : 'Hidden'}</p></div>
              <div><p className="text-[#737373]">Architecture</p><p className="mt-1 font-semibold">{pMeta?.layout_settings?.show_architecture !== false ? 'Visible' : 'Hidden'}</p></div>
              <div><p className="text-[#737373]">Bottom 1sLabs CTA</p><p className="mt-1 font-semibold">{pMeta?.layout_settings?.show_callout !== false ? 'Visible' : 'Hidden'}</p></div>
            </div>
          )}
        </div>
      </BlockWrapper>
    );
  };

  return (
    <CmsOverrideProvider
      override={{
        navbar: navbarConfig,
        bannerSettings,
        homepageSections: sections,
        productDetailSettings: pdConfig,
        navbarItems: publicNavTree,
        pages: previewPagesMap,
      }}
    >
      <div
        ref={scrollContainerRef}
        className="min-h-0 min-w-0 flex-1 overflow-auto bg-[#EFEFEF] p-4"
      >
        <div
          className="mx-auto"
          style={{
            width: `${Math.round(targetLogicalWidth * scale)}px`,
            height: scale < 1 ? `${Math.round(canvasHeight * scale)}px` : 'auto',
          }}
        >
          <div
            ref={innerCanvasRef}
            onClickCapture={(e) => {
              // Prevent Link/<a> elements inside preview canvas from navigating away from Studio
              const anchor = (e.target as HTMLElement).closest('a');
              if (anchor) {
                e.preventDefault();
              }
            }}
            className="flex flex-col overflow-hidden rounded-xl border border-[#DCDCDC] bg-white shadow-sm"
            style={{
              width: `${targetLogicalWidth}px`,
              transform: scale < 1 ? `scale(${scale})` : undefined,
              transformOrigin: 'top left',
              backgroundColor: baseCms.theme.bg_color || '#FFFFFF',
              color: baseCms.theme.text_primary_color || '#171717',
            }}
          >
          {/* Live Interactive Navbar Preview */}
          <BlockWrapper
            label="Navbar & Menu"
            selected={target?.kind === 'navbar'}
            onSelect={() => onSelectTarget({ kind: 'navbar' })}
          >
            <header
              className="border-b px-4 sm:px-6"
              style={{
                backgroundColor: navbarConfig.bg_color || baseCms.theme.navbar_bg_color || '#FFFFFF',
                borderColor: baseCms.theme.border_color || '#EAEAEA',
              }}
            >
              <div
                className="mx-auto flex max-w-[1280px] items-center justify-between gap-4"
                style={{ height: baseCms.theme.navbar_height || '64px' }}
              >
                <div className="flex items-center gap-6">
                  {navbarConfig.show_logo && (
                    <img
                      src={baseCms.identity.logo_main || '/images/logo-kolekt.png'}
                      alt="KOLEKT"
                      className="h-5 w-auto object-contain"
                    />
                  )}
                  {navbarConfig.show_site_name && (
                    <span className="text-sm font-bold">{baseCms.identity.site_name || 'KOLEKT'}</span>
                  )}
                  <nav className="hidden items-center gap-1 md:flex">
                    {publicNavTree.map((item) => (
                      <span
                        key={item.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTarget({ kind: 'navbar', itemId: item.id });
                        }}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          target?.kind === 'navbar' && target.itemId === item.id
                            ? 'bg-[#171717] text-white'
                            : 'text-[#525252] hover:bg-[#F5F5F5]'
                        }`}
                      >
                        {item.label}
                      </span>
                    ))}
                  </nav>
                </div>

                {navbarConfig.show_search && (
                  <div className="hidden h-8 w-44 items-center justify-between rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 text-[11px] text-[#737373] sm:flex">
                    <span className="truncate">{navbarConfig.search_placeholder || 'Search catalog...'}</span>
                    <kbd className="rounded border border-[#E2E2E2] bg-white px-1 text-[9px]">⌘K</kbd>
                  </div>
                )}
              </div>
            </header>
          </BlockWrapper>

          {/* Main Live Canvas Content */}
          <div className="flex-1">{renderCanvasBody()}</div>

          {/* Live Footer */}
          <BlockWrapper
            label="Footer"
            selected={target?.kind === 'footer'}
            onSelect={() => onSelectTarget({ kind: 'footer' })}
          >
            <Footer />
          </BlockWrapper>
          </div>
        </div>
      </div>
    </CmsOverrideProvider>
  );
}
