import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  icon?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  secondaryLabel,
  secondaryTo,
  icon,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-center ${
        compact ? 'px-6 py-10' : 'px-6 py-16'
      }`}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#737373]">
        {icon ?? <Inbox className="h-5 w-5 stroke-[1.5]" />}
      </div>
      <h3 className="text-base font-semibold tracking-tight text-[#171717]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#737373]">{description}</p>
      {(actionLabel && actionTo) || (secondaryLabel && secondaryTo) ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionTo && (
            <Link
              to={actionTo}
              className="inline-flex items-center justify-center rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
            >
              {actionLabel}
            </Link>
          )}
          {secondaryLabel && secondaryTo && (
            <Link
              to={secondaryTo}
              className="inline-flex items-center justify-center rounded-lg border border-[#EAEAEA] bg-white px-4 py-2 text-sm font-medium text-[#171717] transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function ErrorState({
  message = 'Unable to load catalog data right now.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-14 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#171717]">
        <AlertCircle className="h-5 w-5 stroke-[1.5]" />
      </div>
      <h3 className="text-base font-semibold text-[#171717]">Something went wrong</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#737373]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
        >
          Try again
        </button>
      )}
    </div>
  );
}

