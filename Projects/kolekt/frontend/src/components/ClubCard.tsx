import { Link } from 'react-router-dom';
import { SafeImage } from './SafeImage';
import type { Club } from '../types/catalog';

interface ClubCardProps {
  club: Club;
  compact?: boolean;
}

export function ClubCard({ club, compact = false }: ClubCardProps) {
  const isNational = club.entity_type === 'national_team';

  return (
    <Link
      to={`/clubs/${club.slug}`}
      className={`group flex flex-col items-center rounded-xl border border-[#EAEAEA] bg-white text-center transition-all duration-200 hover:border-[#D4D4D4] hover:bg-[#F8F8F8] ${
        compact ? 'px-3 py-5' : 'px-4 py-6'
      }`}
    >
      {/* Logo strictly above club name inside square container with object-contain */}
      <div className="flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
        <SafeImage
          src={club.logo_url ?? undefined}
          alt={`${club.name} ${isNational ? 'flag' : 'crest'}`}
          fallbackLabel={club.short_name || club.name}
          fallbackVariant="crest"
          className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
            isNational ? 'rounded-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]' : ''
          }`}
        />
      </div>

      <h3 className="mt-3.5 text-sm font-semibold tracking-tight text-[#171717]">
        {club.short_name || club.name}
      </h3>

      {!compact && club.league && (
        <p className="mt-0.5 text-xs text-[#737373]">{club.league}</p>
      )}

      <span className="mt-2 text-[11px] font-medium text-[#A3A3A3]">
        {club.product_count === 1
          ? '1 jersey'
          : club.product_count > 1
            ? `${club.product_count} jerseys`
            : 'Collection'}
      </span>
    </Link>
  );
}

