import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { Category } from '../types/catalog';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#EAEAEA] bg-white transition-colors hover:border-[#D4D4D4]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F8F8]">
        <SafeImage
          src={category.image_url ?? undefined}
          alt={category.name}
          fallbackLabel={category.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#171717]">{category.name}</h3>
          {category.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#737373]">
              {category.description}
            </p>
          )}
          <p className="mt-2 text-[11px] font-medium text-[#A3A3A3]">
            {category.product_count === 1
              ? '1 item'
              : category.product_count > 1
                ? `${category.product_count} items`
                : 'Curating catalog'}
          </p>
        </div>
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#A3A3A3] transition-colors group-hover:text-[#171717]" />
      </div>
    </Link>
  );
}

