export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] w-full rounded-lg bg-[#F3F3F3]" />
          <div className="mt-3 h-3 w-1/3 rounded bg-[#F3F3F3]" />
          <div className="mt-2 h-4 w-3/4 rounded bg-[#EAEAEA]" />
          <div className="mt-2 h-3.5 w-1/2 rounded bg-[#F3F3F3]" />
        </div>
      ))}
    </div>
  );
}

export function ClubGridSkeleton({ count = 7 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse flex-col items-center rounded-xl border border-[#EAEAEA] bg-white p-5"
        >
          <div className="h-14 w-14 rounded-lg bg-[#F3F3F3]" />
          <div className="mt-3 h-3.5 w-20 rounded bg-[#EAEAEA]" />
        </div>
      ))}
    </div>
  );
}

export function PageLoadingState() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-56 rounded bg-[#EAEAEA]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#F3F3F3]" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

