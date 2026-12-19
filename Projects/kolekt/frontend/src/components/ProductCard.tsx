import { Link } from 'react-router-dom';
import { useCms } from '../contexts/SettingsContext';
import { SafeImage } from './SafeImage';
import { formatPrice } from '../utils/format';
import type { ProductSummary } from '../types/catalog';

interface ProductCardProps {
  product: ProductSummary;
}

export function ProductCard({ product }: ProductCardProps) {
  const { productCards, features } = useCms();
  const priceLabel = formatPrice(product.price, product.currency);

  const primaryCollection = product.collections?.[0];
  const secondaryLabel =
    (productCards.show_club ? (primaryCollection?.name || product.club?.name) : undefined) ||
    (productCards.show_brand ? product.brand?.name : undefined) ||
    (productCards.show_category ? product.category?.name : undefined);

  const aspectClass =
    productCards.image_aspect === '1/1'
      ? 'aspect-square'
      : productCards.image_aspect === '4/5'
        ? 'aspect-[4/5]'
        : productCards.image_aspect === '4/3'
          ? 'aspect-[4/3]'
          : 'aspect-[3/4]';

  const imgFitClass = productCards.image_fit === 'contain' ? 'object-contain p-2' : 'object-cover';
  const hoverImgClass = productCards.hover_effect === 'zoom' ? 'group-hover:scale-[1.03]' : '';
  const hoverCardClass = productCards.hover_effect === 'lift' ? 'transition-transform duration-300 hover:-translate-y-1' : '';

  const showPrice = features.prices_enabled !== false && productCards.show_price !== false;

  return (
    <article
      className={`group flex flex-col ${hoverCardClass} ${
        productCards.card_bg && productCards.card_bg !== 'transparent' ? 'p-3' : ''
      }`}
      style={{
        backgroundColor: productCards.card_bg !== 'transparent' ? productCards.card_bg : undefined,
        borderRadius: productCards.border_radius || '12px',
      }}
    >
      <div
        className={`relative ${aspectClass} w-full overflow-hidden ${
          productCards.show_border !== false ? 'border border-[#EAEAEA]' : ''
        }`}
        style={{
          backgroundColor: productCards.image_bg || '#F8F8F8',
          borderRadius: productCards.border_radius || '12px',
        }}
      >
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={product.primary_image ?? undefined}
            alt={product.primary_image_alt || product.name}
            fallbackLabel={product.club?.short_name || product.name}
            className={`h-full w-full ${imgFitClass} transition-transform duration-500 ease-out ${hoverImgClass}`}
          />
        </Link>

        {productCards.show_badge && product.badge && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md border border-[#EAEAEA] bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#171717]">
            {product.badge}
          </span>
        )}
      </div>

      <div
        className={`mt-3 flex flex-1 flex-col ${
          productCards.card_layout === 'centered' ? 'items-center text-center' : ''
        }`}
      >
        {(secondaryLabel || (productCards.show_season && product.season)) && (
          <div className="flex w-full items-center justify-between gap-2 text-xs text-[#737373]">
            <span className="truncate font-medium">{secondaryLabel}</span>
            {productCards.show_season && product.season && (
              <span className="shrink-0">{product.season}</span>
            )}
          </div>
        )}

        {productCards.show_name !== false && (
          <Link
            to={`/product/${product.slug}`}
            className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#171717] transition-colors group-hover:text-[#525252]"
          >
            {product.name}
          </Link>
        )}

        <div className="mt-1.5 flex w-full items-center justify-between gap-2">
          {showPrice ? (
            priceLabel ? (
              <span className="text-sm font-medium text-[#171717]">{priceLabel}</span>
            ) : (
              <span className="text-xs text-[#737373]">
                {product.product_type || product.category?.name || 'Catalog Item'}
              </span>
            )
          ) : (
            <span className="text-xs text-[#737373]">{product.product_type || ''}</span>
          )}

          {productCards.show_brand && product.brand && (primaryCollection || product.club) && (
            <span className="text-[11px] text-[#A3A3A3]">{product.brand.name}</span>
          )}
        </div>

        {productCards.show_custom_attributes !== false &&
          product.card_attributes &&
          product.card_attributes.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {product.card_attributes.slice(0, 3).map((ca, idx) => (
                <span
                  key={`${ca.attribute_name}-${idx}`}
                  className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] text-[#525252]"
                >
                  {ca.attribute_value}
                  {ca.unit ? ` ${ca.unit}` : ''}
                </span>
              ))}
            </div>
          )}

        {productCards.show_availability && features.availability_enabled !== false && product.stock_status && (
          <span className="mt-1.5 text-[11px] font-medium text-[#525252]">{product.stock_status}</span>
        )}
      </div>
    </article>
  );
}
