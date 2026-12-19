import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shirt } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { HeroBanner } from '../components/HeroBanner';
import { SectionHeader } from '../components/SectionHeader';
import { ProductGrid } from '../components/ProductGrid';
import { ClubCard } from '../components/ClubCard';
import { CollectionCard } from '../components/CollectionCard';
import { CategoryCard } from '../components/CategoryCard';
import { BrandCard } from '../components/BrandCard';
import { ClubGridSkeleton, ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { HomePayload } from '../types/catalog';

export function HomePage() {
  useSeo({
    title: 'KOLEKT — Your Club. Your Colors.',
    description:
      'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
  });

  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getHome(controller.signal)
      .then((res) => {
        setData(res);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load catalog.');
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (error && !data) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* 1. Hero Banner */}
      <HeroBanner settings={data?.settings ?? {}} slides={data?.banners} />

      {/* 2. Featured Jerseys */}
      <section className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <SectionHeader
          title="Featured Jerseys"
          subtitle="Curated highlights from our verified football jersey catalog."
          viewAllTo="/products"
          viewAllLabel="View all products"
        />

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : data && data.featured_products.length > 0 ? (
          <ProductGrid products={data.featured_products} />
        ) : (
          <EmptyState
            compact
            icon={<Shirt className="h-5 w-5 stroke-[1.5]" />}
            title="Verified jerseys coming soon"
            description="We only publish verified jersey records with properly sourced product imagery. Explore clubs and collections below while our initial drops are being curated."
            actionLabel="Explore Clubs"
            actionTo="/clubs"
            secondaryLabel="Browse Collections"
            secondaryTo="/collections"
          />
        )}
      </section>

      {/* 3. Explore Your Favorite Clubs */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <SectionHeader
          title="Explore Your Favorite Clubs"
          subtitle="Browse jersey archives by iconic international football clubs."
          viewAllTo="/clubs?type=club"
          viewAllLabel="All clubs"
        />

        {loading ? (
          <ClubGridSkeleton count={14} />
        ) : data && data.clubs.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
            {data.clubs.map((club) => (
              <ClubCard key={club.id} club={club} compact />
            ))}
          </div>
        ) : (
          <EmptyState
            compact
            title="No clubs available yet"
            description="Club collections will appear here once added to the catalog."
          />
        )}
      </section>

      {/* 4. Popular Collections */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <SectionHeader
          title="Popular Collections"
          subtitle="Discover jerseys organized by matchday role and archival era."
          viewAllTo="/collections"
          viewAllLabel="All collections"
        />

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : data && data.collections.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        ) : null}
      </section>

      {/* 5. Recently Added Jerseys */}
      {!loading && data && data.recent_products.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <SectionHeader
            title="Recently Added Jerseys"
            subtitle="The latest verified additions published to the KOLEKT catalog."
            viewAllTo="/products?sort=newest"
            viewAllLabel="See newest"
          />
          <ProductGrid products={data.recent_products} />
        </section>
      )}

      {/* 6. National Teams */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <SectionHeader
          title="National Teams"
          subtitle="International football federations and tournament heritage kits."
          viewAllTo="/clubs?type=national_team"
          viewAllLabel="All national teams"
        />

        {loading ? (
          <ClubGridSkeleton count={9} />
        ) : data && data.national_teams.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
            {data.national_teams.map((team) => (
              <ClubCard key={team.id} club={team} compact />
            ))}
          </div>
        ) : null}
      </section>

      {/* 7. Categories */}
      {!loading && data && data.categories.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <SectionHeader
            title="Categories"
            subtitle="Structured for football jerseys today and built to scale across physical product categories."
            viewAllTo="/categories"
            viewAllLabel="All categories"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>
      )}

      {/* 8. Brands / Manufacturers */}
      {!loading && data && data.brands.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <SectionHeader
            title="Brands & Manufacturers"
            subtitle="Explore products by kit maker and brand directory."
            viewAllTo="/brands"
            viewAllLabel="All brands"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {data.brands.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        </section>
      )}

      {/* Subtle Editorial Footer Callout */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
              Built by 1sLabs
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#171717] sm:text-xl">
              A cleaner way to present physical products online.
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[#737373]">
              KOLEKT is a universal digital catalog designed for clarity, structured product attributes, and
              effortless visual browsing.
            </p>
          </div>
          <Link
            to="/about"
            className="shrink-0 rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
          >
            Learn about KOLEKT
          </Link>
        </div>
      </section>
    </div>
  );
}

