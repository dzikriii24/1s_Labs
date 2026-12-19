import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  viewAllTo?: string;
  viewAllLabel?: string;
}

export function SectionHeader({
  title,
  subtitle,
  viewAllTo,
  viewAllLabel = 'View all',
}: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#171717] sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-[#737373]">{subtitle}</p>}
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#525252] transition-colors hover:text-[#171717]"
        >
          {viewAllLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

