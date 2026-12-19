import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { SearchBar } from '../components/SearchBar';
import { ProductGrid } from '../components/ProductGrid';
import { ClubCard } from '../components/ClubCard';
import { CategoryCard } from '../components/CategoryCard';
import { BrandCard } from '../components/BrandCard';
import { CollectionCard } from '../components/CollectionCard';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Brand, Category, Club, Collection, ProductSummary } from '../types/catalog';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();

  useSeo({
    title: q ? `Search: ${q}` : 'Search Catalog',
    description: 'Search products, collections, categories, and brands on KOLEKT.',
  });

  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [suggestions, setSuggestions] = useState<{
    clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'logo_url' | 'entity_type'>[];
    categories: Pick<Category, 'id' | 'name' | 'slug'>[];
  }>({ clubs: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .search(q, controller.signal)
      .then((res) => {
        setProducts(res.products);
        setClubs(res.clubs);
        setCollections(res.collections || []);
        setCategories(res.categories);
        setBrands(res.brands);
        setSuggestions(res.suggestions);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Search failed.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [q]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  const totalMatches = products.length + clubs.length + collections.length + categories.length + brands.length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Search</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          {q ? `Results for "${q}"` : 'Search the Catalog'}
        </h1>
        <div className="mt-5">
          <SearchBar
            key={q}
            size="md"
            initialValue={q}
            placeholder="Search products, brands, categories, or collections..."
            onSubmitSearch={(nextQ) => {
              if (nextQ) setSearchParams({ q: nextQ });
              else setSearchParams({});
            }}
          />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ProductGridSkeleton count={4} />
      ) : !q ? (
        <div className="space-y-8">
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">Popular Highlights</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.clubs.map((c) => (
                <Link
                  key={c.id}
                  to={`/clubs/${c.slug}`}
                  className="rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#F8F8F8]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {suggestions.categories.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[#171717]">Categories</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2 text-xs font-medium text-[#525252] transition-colors hover:border-[#171717] hover:text-[#171717]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : totalMatches === 0 ? (
        <div className="space-y-8">
          <EmptyState
            icon={<SearchIcon className="h-5 w-5 stroke-[1.5]" />}
            title={`No results for "${q}"`}
            description="We could not find any matching products, collections, categories, or brands. Try another keyword or explore suggestions below."
            actionLabel="Browse Catalog"
            actionTo="/products"
            secondaryLabel="View Categories"
            secondaryTo="/categories"
          />

          {suggestions.clubs.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[#171717]">Suggested Clubs</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.clubs.map((c) => (
                  <Link
                    key={c.id}
                    to={`/clubs/${c.slug}`}
                    className="rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-12">
          {products.length > 0 && (
            <section>
              <h2 className="mb-5 text-lg font-bold tracking-tight text-[#171717]">
                Products ({products.length})
              </h2>
              <ProductGrid products={products} />
            </section>
          )}

          {collections.length > 0 && (
            <section>
              <h2 className="mb-5 text-lg font-bold tracking-tight text-[#171717]">
                Collections ({collections.length})
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {collections.map((col) => (
                  <CollectionCard key={col.id} collection={col} />
                ))}
              </div>
            </section>
          )}

          {clubs.length > 0 && (
            <section>
              <h2 className="mb-5 text-lg font-bold tracking-tight text-[#171717]">
                Clubs &amp; National Teams ({clubs.length})
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {clubs.map((club) => (
                  <ClubCard key={club.id} club={club} />
                ))}
              </div>
            </section>
          )}

          {categories.length > 0 && (
            <section>
              <h2 className="mb-5 text-lg font-bold tracking-tight text-[#171717]">
                Categories ({categories.length})
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((cat) => (
                  <CategoryCard key={cat.id} category={cat} />
                ))}
              </div>
            </section>
          )}

          {brands.length > 0 && (
            <section>
              <h2 className="mb-5 text-lg font-bold tracking-tight text-[#171717]">
                Brands ({brands.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {brands.map((brand) => (
                  <BrandCard key={brand.id} brand={brand} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

