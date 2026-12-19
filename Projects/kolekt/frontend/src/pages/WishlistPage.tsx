import { useEffect, useState } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { useWishlist } from '../contexts/WishlistContext';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { ProductSummary } from '../types/catalog';

export function WishlistPage() {
  useSeo({
    title: 'Saved Items',
    description: 'Your saved favorite products on KOLEKT, stored privately in your browser.',
  });

  const { ids, clear } = useWishlist();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getProducts({ ids: ids.join(','), limit: 48 }, controller.signal)
      .then((res) => setProducts(res.products))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load saved items.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [ids]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#EAEAEA] pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Favorites</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Saved Items
          </h1>
          <p className="mt-2 text-sm text-[#737373]">
            Items you save are stored locally in this browser—no account required.
          </p>
        </div>

        {ids.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-medium text-[#737373] transition-colors hover:border-[#171717] hover:text-[#171717]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      {error ? (
        <ErrorState message={error} />
      ) : loading ? (
        <ProductGridSkeleton count={4} />
      ) : products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyState
          icon={<Heart className="h-5 w-5 stroke-[1.5]" />}
          title="No saved items yet"
          description="Tap the heart icon on any product to keep a shortlist of jerseys and items you want to revisit."
          actionLabel="Explore Catalog"
          actionTo="/products"
          secondaryLabel="Browse Clubs"
          secondaryTo="/clubs"
        />
      )}
    </div>
  );
}
