import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, Copy, ExternalLink, MessageCircle, Minus, Plus, Share2, ShieldCheck } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { ProductGallery } from '../components/ProductGallery';
import { SizeChartCard } from '../components/SizeChartCard';
import { ProductGrid } from '../components/ProductGrid';
import { PageLoadingState } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import { buildWhatsAppUrl, formatPrice, isValidExternalUrl } from '../utils/format';
import type { ProductDetail, ProductSummary, ProductVariant } from '../types/catalog';

const COMPANY_WHATSAPP_FALLBACK = '6285156296580';

interface SpecItem {
  label: string;
  value: string;
  to?: string;
  copyable?: boolean;
}

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const { productDetailSettings: pd, features, contact, seo } = useCms();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [related, setRelated] = useState<ProductSummary[]>([]);
  const [defaultWhatsapp, setDefaultWhatsapp] = useState(COMPANY_WHATSAPP_FALLBACK);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, ProductVariant>>({});
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [copiedSpec, setCopiedSpec] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const productJsonLd = useMemo(() => {
    if (!product || seo.product_json_ld_enabled === false) return null;
    const base: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || product.short_description || product.name,
      image: product.images.map((i) => i.image_url).filter(Boolean),
    };
    if (product.sku) base.sku = product.sku;
    if (product.brand) {
      base.brand = { '@type': 'Brand', name: product.brand.name };
    }
    if (product.price !== null && features.prices_enabled !== false) {
      base.offers = {
        '@type': 'Offer',
        priceCurrency: product.currency || 'IDR',
        price: product.price,
        availability:
          product.stock_status?.toLowerCase().includes('out') || product.stock_status?.toLowerCase().includes('sold')
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
      };
    }
    return base;
  }, [product, seo.product_json_ld_enabled, features.prices_enabled]);

  useSeo({
    title: product ? (product.seo_title || product.name) : 'Product Detail',
    description: product?.seo_description || product?.short_description || product?.description || 'View product details and specifications on KOLEKT.',
    image: product?.images?.[0]?.image_url || undefined,
    jsonLd: productJsonLd,
  });

  const load = useCallback(() => {
    if (!slug) return () => {};
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setNotFound(false);

    catalogApi
      .getProduct(slug, controller.signal)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related_products);
        setDefaultWhatsapp(res.default_whatsapp || contact.whatsapp_number || COMPANY_WHATSAPP_FALLBACK);
        setQuantity(1);

        const defaults: Record<string, ProductVariant> = {};
        const groups = new Map<string, ProductVariant[]>();
        for (const v of res.product.variants ?? []) {
          const list = groups.get(v.variant_group) ?? [];
          list.push(v);
          groups.set(v.variant_group, list);
        }
        for (const [groupName, opts] of groups.entries()) {
          const available = opts.filter((o) => o.is_available);
          if (available.length > 0) {
            const preferred =
              groupName.toLowerCase() === 'size'
                ? available.find((o) => o.variant_label.toUpperCase() === 'M') ?? available[0]
                : available[0];
            defaults[groupName] = preferred;
          }
        }
        setSelectedVariants(defaults);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message || 'Unable to load product.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [slug, contact.whatsapp_number]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  const variantGroups = useMemo(() => {
    if (!product?.variants?.length) return [];
    const map = new Map<string, ProductVariant[]>();
    for (const v of product.variants) {
      const list = map.get(v.variant_group) ?? [];
      list.push(v);
      map.set(v.variant_group, list);
    }
    return Array.from(map.entries());
  }, [product]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share && product) {
      try {
        await navigator.share({
          title: `${product.name} — KOLEKT`,
          text: product.description || product.name,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore
    }
  };

  const copySpecValue = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedSpec(label);
      setTimeout(() => setCopiedSpec(null), 1600);
    } catch {
      // Ignore
    }
  };

  if (loading && !product) return <PageLoadingState />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is not yet published."
          actionLabel="Browse All Products"
          actionTo="/products"
          secondaryLabel="Explore Clubs"
          secondaryTo="/clubs"
        />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Unable to load product.'} onRetry={load} />
      </div>
    );
  }

  const activePriceOverride = Object.values(selectedVariants).find((v) => v.price_override !== null)?.price_override;
  const displayPrice = formatPrice(activePriceOverride ?? product.price, product.currency);
  const whatsappNumber = (product.whatsapp_number || contact.whatsapp_number || defaultWhatsapp || COMPANY_WHATSAPP_FALLBACK).trim();

  const selectedVariantPairs = Object.entries(selectedVariants).map(([group, opt]) => ({
    group,
    value: opt.variant_label,
  }));

  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappNumber,
    productName: product.name,
    pageUrl: typeof window !== 'undefined' ? window.location.href : `https://kolekt.1slabs.my.id/product/${product.slug}`,
    categoryName: product.category?.name,
    collectionName: product.collections?.[0]?.name || product.club?.name,
    clubName: product.club?.name,
    brandName: product.brand?.name,
    season: product.season,
    productType: product.product_type,
    priceLabel: features.prices_enabled !== false && pd.show_price !== false ? displayPrice : null,
    selectedVariants: selectedVariantPairs,
    quantity,
  });

  const specItems: SpecItem[] = [];
  if (product.sku) {
    specItems.push({ label: 'SKU', value: product.sku, copyable: true });
  }
  if (product.collections && product.collections.length > 0 && pd.show_club !== false) {
    for (const col of product.collections) {
      const colRoute =
        col.collection_type === 'football_club' || col.collection_type === 'national_team'
          ? `/clubs/${col.slug}`
          : `/collections/${col.slug}`;
      specItems.push({
        label:
          col.collection_type === 'national_team'
            ? 'National Team'
            : col.collection_type === 'football_club'
              ? 'Club'
              : 'Collection',
        value: col.name,
        to: colRoute,
      });
    }
  } else if (product.club && pd.show_club !== false) {
    specItems.push({
      label: product.club.entity_type === 'national_team' ? 'National Team' : 'Club',
      value: product.club.name,
      to: `/clubs/${product.club.slug}`,
    });
  }
  if (product.brand && pd.show_brand !== false) {
    specItems.push({
      label: 'Brand',
      value: product.brand.name,
      to: `/brand/${product.brand.slug}`,
    });
  }
  if (product.category) {
    specItems.push({
      label: 'Category',
      value: product.category.name,
      to: `/category/${product.category.slug}`,
    });
  }

  const seenAttrKeys = new Set<string>();
  const seenLabels = new Set<string>();
  for (const attr of product.attributes) {
    if (attr.show_on_detail === false) continue;
    if (attr.attr_key) seenAttrKeys.add(attr.attr_key);
    seenLabels.add(attr.attribute_name.trim().toLowerCase());
    const lowerName = attr.attribute_name.toLowerCase();
    const isCode = lowerName.includes('code') || lowerName.includes('sku');
    const formattedVal = attr.unit ? `${attr.attribute_value} ${attr.unit}` : attr.attribute_value;
    const toUrl =
      attr.attr_key === 'season'
        ? `/products?season=${encodeURIComponent(attr.attribute_value)}`
        : attr.attr_key === 'product_type'
          ? `/products?type=${encodeURIComponent(attr.attribute_value)}`
          : undefined;

    specItems.push({
      label: attr.attribute_name,
      value: formattedVal,
      to: toUrl,
      copyable: isCode,
    });
  }

  if (product.season && !seenAttrKeys.has('season') && !seenLabels.has('season')) {
    specItems.push({
      label: 'Season',
      value: product.season,
      to: `/products?season=${encodeURIComponent(product.season)}`,
    });
  }
  if (product.product_type && !seenAttrKeys.has('product_type') && !seenLabels.has('kit type') && !seenLabels.has('type')) {
    specItems.push({
      label: 'Edition / Type',
      value: product.product_type,
      to: `/products?type=${encodeURIComponent(product.product_type)}`,
    });
  }
  if (product.color && !seenAttrKeys.has('color') && !seenLabels.has('colorway') && !seenLabels.has('color')) {
    specItems.push({ label: 'Color', value: product.color });
  }
  if (product.material && !seenAttrKeys.has('material') && !seenLabels.has('material')) {
    specItems.push({ label: 'Material', value: product.material });
  }
  if (product.condition_status) specItems.push({ label: 'Condition', value: product.condition_status });
  if (product.authenticity_status) specItems.push({ label: 'Authenticity', value: product.authenticity_status });

  const showBreadcrumbs = features.breadcrumbs_enabled !== false && pd.show_breadcrumbs !== false;
  const showPrice = features.prices_enabled !== false && pd.show_price !== false;
  const showAvail = features.availability_enabled !== false && pd.show_availability !== false;
  const showSpecs = features.specifications_enabled !== false && pd.show_specifications !== false;
  const showRelated = features.related_products_enabled !== false && pd.show_related_products !== false;
  const showWhatsapp = features.whatsapp_button_enabled !== false && pd.show_whatsapp_button !== false && contact.whatsapp_enabled !== false;
  const showShare = features.sharing_enabled !== false && pd.show_share_button !== false;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {showBreadcrumbs && (
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-[#737373]">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {product.category && (
            <>
              <Link to={`/category/${product.category.slug}`} className="hover:text-[#171717]">{product.category.name}</Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          {product.club && pd.show_club !== false && (
            <>
              <Link to={`/clubs/${product.club.slug}`} className="hover:text-[#171717]">{product.club.name}</Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="truncate font-medium text-[#171717]">{product.name}</span>
        </nav>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
          {pd.show_image_attribution && product.images[0]?.attribution && (
            <p className="mt-2.5 text-[11px] text-[#737373]">
              Image: {product.images[0].attribution}
              {product.images[0].source_platform ? ` · ${product.images[0].source_platform}` : ''}
            </p>
          )}
          {pd.show_size_chart !== false && (
            <SizeChartCard sizeChart={product.size_chart} selectedSize={selectedVariants['Size']?.variant_label} />
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#737373]">
            {pd.show_club !== false && (product.collections?.[0] || product.club) && (
              <Link
                to={
                  product.collections?.[0] &&
                  product.collections[0].collection_type !== 'football_club' &&
                  product.collections[0].collection_type !== 'national_team'
                    ? `/collections/${product.collections[0].slug}`
                    : product.club
                      ? `/clubs/${product.club.slug}`
                      : `/collections/${product.collections![0].slug}`
                }
                className="hover:text-[#171717] hover:underline"
              >
                {product.collections?.[0]?.name || product.club?.name}
              </Link>
            )}
            {pd.show_club !== false && (product.collections?.[0] || product.club) && pd.show_brand !== false && product.brand && <span>·</span>}
            {pd.show_brand !== false && product.brand && (
              <Link to={`/brand/${product.brand.slug}`} className="hover:text-[#171717] hover:underline">
                {product.brand.name}
              </Link>
            )}
            {product.category && (
              <>
                {(pd.show_club !== false && (product.collections?.[0] || product.club)) ||
                (pd.show_brand !== false && product.brand) ? (
                  <span>·</span>
                ) : null}
                <Link to={`/category/${product.category.slug}`} className="hover:text-[#171717] hover:underline">
                  {product.category.name}
                </Link>
              </>
            )}
          </div>

          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">{product.name}</h1>

          {showAvail && (product.authenticity_status || product.stock_status) && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {product.authenticity_status && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 py-1 text-xs font-medium text-[#525252]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {product.authenticity_status}
                </span>
              )}
              {product.stock_status && (
                <span className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-1 text-xs font-medium text-[#525252]">
                  {product.stock_status}
                </span>
              )}
            </div>
          )}

          {showPrice && displayPrice && (
            <p className="mt-5 text-2xl font-semibold tracking-tight text-[#171717]">{displayPrice}</p>
          )}

          {pd.show_description !== false && product.description && (
            <p className="mt-5 text-sm leading-relaxed text-[#525252]">{product.description}</p>
          )}

          <div className="mt-7 space-y-5 border-t border-[#EAEAEA] pt-6">
            {variantGroups.map(([groupName, options]) => (
              <div key={groupName}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">{groupName}</p>
                  {selectedVariants[groupName] && (
                    <span className="text-xs text-[#737373]">
                      Selected: <strong className="font-medium text-[#171717]">{selectedVariants[groupName].variant_label}</strong>
                    </span>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {options.map((opt) => {
                    const isSelected = selectedVariants[groupName]?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!opt.is_available}
                        onClick={() => setSelectedVariants((prev) => ({ ...prev, [groupName]: opt }))}
                        className={`min-w-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : opt.is_available
                              ? 'border-[#EAEAEA] bg-white text-[#171717] hover:border-[#171717]'
                              : 'cursor-not-allowed border-[#EAEAEA] bg-[#F8F8F8] text-[#A3A3A3] line-through'
                        }`}
                      >
                        {opt.variant_label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {showWhatsapp && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">Quantity</p>
                <div className="mt-2.5 inline-flex items-center rounded-lg border border-[#EAEAEA] bg-white">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]">
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-10 text-center text-xs font-semibold text-[#171717]">{quantity}</span>
                  <button type="button" onClick={() => setQuantity((q) => Math.min(99, q + 1))} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {showWhatsapp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#171717] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#333333] sm:flex-initial sm:min-w-[240px]"
              >
                <MessageCircle className="h-4 w-4" />
                {pd.whatsapp_cta_label || 'Order via WhatsApp'}
              </a>
            )}

            {pd.show_external_cta && isValidExternalUrl(product.external_url) && (
              <a
                href={product.external_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 py-3.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                Official Reference
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            {showShare && (
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 py-3.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Link Copied' : 'Share'}
              </button>
            )}
          </div>

          {showSpecs && specItems.length > 0 && (
            <section className="mt-10 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
              <div className="border-b border-[#EAEAEA] bg-[#F8F8F8] px-5 py-3.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                  Specifications &amp; Details
                </h2>
              </div>

              <dl className="grid grid-cols-1 divide-y divide-[#EAEAEA] sm:grid-cols-2 sm:divide-y-0">
                {specItems.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className={`flex flex-col justify-between gap-1 px-5 py-3.5 sm:border-b sm:border-[#EAEAEA] ${
                      idx % 2 === 0 ? 'sm:border-r sm:border-[#EAEAEA]' : ''
                    } ${idx >= specItems.length - (specItems.length % 2 === 0 ? 2 : 1) ? 'sm:border-b-0' : ''}`}
                  >
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">{item.label}</dt>
                    <dd className="flex items-center justify-between gap-2 text-sm font-medium text-[#171717]">
                      {item.to ? (
                        <Link to={item.to} className="hover:underline">{item.value}</Link>
                      ) : (
                        <span>{item.value}</span>
                      )}
                      {item.copyable && (
                        <button
                          type="button"
                          onClick={() => copySpecValue(item.label, item.value)}
                          aria-label={`Copy ${item.label}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#EAEAEA] bg-[#F8F8F8] px-2 py-0.5 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#171717] hover:text-[#171717]"
                        >
                          {copiedSpec === item.label ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {showRelated && related.length > 0 && (
        <section className="mt-16 border-t border-[#EAEAEA] pt-14">
          <h2 className="mb-6 text-xl font-bold tracking-tight text-[#171717]">Related Items</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
