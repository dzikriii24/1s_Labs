import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { Collection } from '../types/catalog';

interface CollectionCardProps {
  collection: Collection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link
      to={`/collections/${collection.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-[#EAEAEA] bg-white transition-colors hover:border-[#D4D4D4]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F8F8]">
        <SafeImage
          src={collection.image_url ?? undefined}
          alt={collection.name}
          fallbackLabel={collection.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {collection.subtitle && (
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#737373]">
              {collection.subtitle}
            </span>
          )}
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[#171717]">
            {collection.name}
          </h3>
          {collection.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#737373]">
              {collection.description}
            </p>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs font-medium text-[#171717]">
          <span className="text-[#737373]">
            {collection.product_count > 0 ? `${collection.product_count} jerseys` : 'View collection'}
          </span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

