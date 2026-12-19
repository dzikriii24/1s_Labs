import { ProductCard } from './ProductCard';
import type { ProductSummary } from '../types/catalog';

interface ProductGridProps {
  products: ProductSummary[];
  columns?: 3 | 4;
}

export function ProductGrid({ products, columns = 4 }: ProductGridProps) {
  const gridCols =
    columns === 3
      ? 'grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3'
      : 'grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4';

  return (
    <div className={`grid ${gridCols}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

