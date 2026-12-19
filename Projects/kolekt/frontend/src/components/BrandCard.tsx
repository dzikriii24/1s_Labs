import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { Brand } from '../types/catalog';

interface BrandCardProps {
  brand: Brand;
}

export function BrandCard({ brand }: BrandCardProps) {
  return (
    <Link
      to={`/brand/${brand.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-white p-5 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          {brand.logo_url ? (
            <div className="flex h-11 w-16 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-2 transition-colors group-hover:bg-white">
              <SafeImage
                src={brand.logo_url}
                alt={`${brand.name} logo`}
                fallbackVariant="crest"
                fallbackLabel={brand.name}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] text-xs font-bold tracking-wider text-[#171717] transition-colors group-hover:bg-white">
              {brand.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <ArrowUpRight className="h-4 w-4 text-[#A3A3A3] transition-colors group-hover:text-[#171717]" />
        </div>

        <h3 className="mt-4 text-base font-semibold tracking-tight text-[#171717]">{brand.name}</h3>
        {brand.country && <p className="mt-0.5 text-xs text-[#A3A3A3]">{brand.country}</p>}
        {brand.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#737373]">
            {brand.description}
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-[#EAEAEA] pt-3 text-[11px] font-medium text-[#737373]">
        {brand.product_count === 1
          ? '1 item'
          : brand.product_count > 1
            ? `${brand.product_count} items`
            : 'Explore brand'}
      </div>
    </Link>
  );
}

