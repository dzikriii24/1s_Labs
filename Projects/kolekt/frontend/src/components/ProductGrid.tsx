import { useCms } from '../contexts/SettingsContext';
import { ProductCard } from './ProductCard';
import type { ProductSummary } from '../types/catalog';

interface ProductGridProps {
  products: ProductSummary[];
  columns?: 3 | 4;
}

export function ProductGrid({ products, columns }: ProductGridProps) {
  const { catalogSettings, theme } = useCms();
  const effectiveCols = columns ?? catalogSettings.grid_columns ?? (theme.product_grid_columns === 3 ? 3 : 4);
  const gridCols =
    effectiveCols === 3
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
