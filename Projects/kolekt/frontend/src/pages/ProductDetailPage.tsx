import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, ExternalLink, MessageCircle, Minus, Plus, Share2, ShieldCheck } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ProductGallery } from '../components/ProductGallery';
import { ProductGrid } from '../components/ProductGrid';
import { PageLoadingState } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import { buildWhatsAppUrl, formatPrice, formatWhatsAppDisplay, isValidExternalUrl } from '../utils/format';
import type { ProductDetail, ProductSummary, ProductVariant } from '../types/catalog';

const COMPANY_WHATSAPP_FALLBACK = '6285156296580';

export function ProductDetailPage() {
  const { slug = '' } = useParams();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [related, setRelated] = useState<ProductSummary[]>([]);
  const [defaultWhatsapp, setDefaultWhatsapp] = useState(COMPANY_WHATSAPP_FALLBACK);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, ProductVariant>>({});
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: product ? product.name : 'Product Detail',
    description: product?.description || 'View product details and specifications on KOLEKT.',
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
        setDefaultWhatsapp(res.default_whatsapp || COMPANY_WHATSAPP_FALLBACK);
        setQuantity(1);

        // Pre-select default available variant per group (prefer 'M' for Size)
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
  }, [slug]);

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
        // User cancelled or share unsupported, fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure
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
  const validExternal = isValidExternalUrl(product.external_url);
  const whatsappNumber = (product.whatsapp_number || defaultWhatsapp || COMPANY_WHATSAPP_FALLBACK).trim();

  const selectedVariantPairs = Object.entries(selectedVariants).map(([group, opt]) => ({
    group,
    value: opt.variant_label,
  }));

  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappNumber,
    productName: product.name,
    pageUrl: typeof window !== 'undefined' ? window.location.href : `https://kolekt.1slabs.my.id/product/${product.slug}`,
    clubName: product.club?.name,
    brandName: product.brand?.name,
    season: product.season,
    productType: product.product_type,
    priceLabel: displayPrice,
    selectedVariants: selectedVariantPairs,
    quantity,
  });

  // Build universal structured specs (combining standard fields present + dynamic product_attributes)
  const specRows: { label: string; value: string }[] = [];
  if (product.club) specRows.push({ label: product.club.entity_type === 'national_team' ? 'National Team' : 'Club', value: product.club.name });
  if (product.brand) specRows.push({ label: 'Brand / Manufacturer', value: product.brand.name });
  if (product.season) specRows.push({ label: 'Season', value: product.season });
  if (product.product_type) specRows.push({ label: 'Type', value: product.product_type });
  if (product.color) specRows.push({ label: 'Color', value: product.color });
  if (product.condition_status) specRows.push({ label: 'Condition', value: product.condition_status });
  if (product.authenticity_status) specRows.push({ label: 'Verification / Status', value: product.authenticity_status });
  for (const attr of product.attributes) {
    specRows.push({ label: attr.attribute_name, value: attr.attribute_value });
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-[#737373]">
        <Link to="/" className="hover:text-[#171717]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.category && (
          <>
            <Link to={`/category/${product.category.slug}`} className="hover:text-[#171717]">
              {product.category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        {product.club && (
          <>
            <Link to={`/clubs/${product.club.slug}`} className="hover:text-[#171717]">
              {product.club.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="truncate font-medium text-[#171717]">{product.name}</span>
      </nav>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Information */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#737373]">
            {product.club && (
              <Link to={`/clubs/${product.club.slug}`} className="hover:text-[#171717] hover:underline">
                {product.club.name}
              </Link>
            )}
            {product.club && product.brand && <span>·</span>}
            {product.brand && (
              <Link to={`/brand/${product.brand.slug}`} className="hover:text-[#171717] hover:underline">
                {product.brand.name}
              </Link>
            )}
            {product.category && (
              <>
                <span>·</span>
                <Link to={`/category/${product.category.slug}`} className="hover:text-[#171717] hover:underline">
                  {product.category.name}
                </Link>
              </>
            )}
          </div>

          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            {product.name}
          </h1>

          {/* Verification & Stock info */}
          {(product.authenticity_status || product.stock_status) && (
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

          {displayPrice && (
            <p className="mt-5 text-2xl font-semibold tracking-tight text-[#171717]">{displayPrice}</p>
          )}

          {product.description && (
            <p className="mt-5 text-sm leading-relaxed text-[#525252]">{product.description}</p>
          )}

          {/* Dynamic Variants + Quantity Selector */}
          <div className="mt-7 space-y-5 border-t border-[#EAEAEA] pt-6">
            {variantGroups.map(([groupName, options]) => (
              <div key={groupName}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    {groupName}
                  </p>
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
                        onClick={() =>
                          setSelectedVariants((prev) => ({
                            ...prev,
                            [groupName]: opt,
                          }))
                        }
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

            {/* Quantity Stepper */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Quantity
              </p>
              <div className="mt-2.5 inline-flex items-center rounded-lg border border-[#EAEAEA] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-10 text-center text-xs font-semibold text-[#171717]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action: Direct Company WhatsApp Order */}
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#171717] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#333333] sm:flex-initial sm:min-w-[240px]"
              >
                <MessageCircle className="h-4 w-4" />
                Order via WhatsApp
              </a>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 py-3.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Link Copied' : 'Share'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#737373]">
              <span>
                Direct order to KOLEKT (1sLabs) WhatsApp · {formatWhatsAppDisplay(whatsappNumber)}
              </span>
              {validExternal && (
                <a
                  href={product.external_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#525252] hover:text-[#171717] hover:underline"
                >
                  Official Reference
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {/* Dynamic Product Specifications / Attributes */}
          {specRows.length > 0 && (
            <div className="mt-10 border-t border-[#EAEAEA] pt-7">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Specifications &amp; Details
              </h2>
              <dl className="mt-4 divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-[#F8F8F8]">
                {specRows.map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className="grid grid-cols-3 gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="font-medium text-[#737373]">{row.label}</dt>
                    <dd className="col-span-2 text-[#171717]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#EAEAEA] pt-14">
          <h2 className="mb-6 text-xl font-bold tracking-tight text-[#171717]">Related Items</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
