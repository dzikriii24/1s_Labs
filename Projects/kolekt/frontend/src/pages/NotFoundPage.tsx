import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';

export function NotFoundPage() {
  useSeo({
    title: 'Page Not Found',
    description: 'The requested page could not be found on KOLEKT.',
  });

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#737373]">
        The catalog page you are looking for does not exist or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Homepage
        </Link>
        <Link
          to="/clubs"
          className="inline-flex items-center justify-center rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
        >
          Explore Clubs
        </Link>
      </div>
    </div>
  );
}

