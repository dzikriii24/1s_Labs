import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { useWishlist } from '../contexts/WishlistContext';
import { formatPrice } from '../utils/format';
import type { ProductSummary } from '../types/catalog';

interface ProductCardProps {
  product: ProductSummary;
}

export function ProductCard({ product }: ProductCardProps) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);
  const priceLabel = formatPrice(product.price, product.currency);
  const secondaryLabel = product.club?.name || product.brand?.name || product.category?.name;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F8F8F8]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={product.primary_image ?? undefined}
            alt={product.primary_image_alt || product.name}
            fallbackLabel={product.club?.short_name || product.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-[#EAEAEA] bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#171717]">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggle(product.id)}
          aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            saved
              ? 'border-[#171717] bg-[#171717] text-white'
              : 'border-[#EAEAEA] bg-white/90 text-[#525252] hover:border-[#171717] hover:text-[#171717]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
          <span className="truncate font-medium">{secondaryLabel}</span>
          {product.season && <span className="shrink-0">{product.season}</span>}
        </div>
        <Link
          to={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#171717] transition-colors group-hover:text-[#525252]"
        >
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {priceLabel ? (
            <span className="text-sm font-medium text-[#171717]">{priceLabel}</span>
          ) : (
            <span className="text-xs text-[#737373]">
              {product.product_type || 'Catalog Showcase'}
            </span>
          )}
          {product.brand && product.club && (
            <span className="text-[11px] text-[#A3A3A3]">{product.brand.name}</span>
          )}
        </div>
      </div>
    </article>
  );
}
