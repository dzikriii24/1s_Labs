import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { NavigationPayload } from '../types/catalog';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  navData: NavigationPayload | null;
}

type MobileSection = 'catalog' | 'categories' | 'collections' | 'clubs' | 'brands';

export function MobileNavigation({ open, onClose, onOpenSearch, navData }: MobileNavigationProps) {
  const [expanded, setExpanded] = useState<MobileSection | null>('catalog');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const toggle = (key: MobileSection) => {
    setExpanded((prev) => (prev === key ? null : key));
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
      <div className="fixed inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-4">
          <Link to="/" onClick={onClose} className="flex items-center">
            <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-5 w-auto object-contain" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#EAEAEA] px-5 py-4">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex w-full items-center gap-2.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2.5 text-left text-sm text-[#737373] transition-colors hover:border-[#171717] hover:bg-white hover:text-[#171717]"
          >
            <Search className="h-4 w-4" />
            <span>Search clubs, jerseys...</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-1">
            {/* Catalog Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggle('catalog')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
              >
                <span>Catalog</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    expanded === 'catalog' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expanded === 'catalog' && (
                <div className="ml-3 space-y-1 border-l border-[#EAEAEA] pl-3 pb-2">
                  <Link
                    to="/products"
                    onClick={onClose}
                    className="block rounded-md px-2 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F8F8]"
                  >
                    All Products
                  </Link>
                  {(navData?.product_types ?? []).map((t) => (
                    <Link
                      key={t}
                      to={`/products?type=${encodeURIComponent(t)}`}
                      onClick={onClose}
                      className="block rounded-md px-2 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8]"
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Categories Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggle('categories')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    expanded === 'categories' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expanded === 'categories' && (
                <div className="ml-3 space-y-1 border-l border-[#EAEAEA] pl-3 pb-2">
                  {(navData?.categories ?? []).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8]"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[11px] text-[#A3A3A3]">{cat.product_count}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Collections Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggle('collections')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    expanded === 'collections' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expanded === 'collections' && (
                <div className="ml-3 space-y-1 border-l border-[#EAEAEA] pl-3 pb-2">
                  {(navData?.collections ?? []).map((col) => (
                    <Link
                      key={col.id}
                      to={`/collections/${col.slug}`}
                      onClick={onClose}
                      className="block rounded-md px-2 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8]"
                    >
                      {col.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Clubs Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggle('clubs')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
              >
                <span>Clubs &amp; Teams</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    expanded === 'clubs' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expanded === 'clubs' && (
                <div className="ml-3 space-y-1 border-l border-[#EAEAEA] pl-3 pb-2">
                  <Link
                    to="/clubs"
                    onClick={onClose}
                    className="block rounded-md px-2 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F8F8]"
                  >
                    All Clubs &amp; National Teams
                  </Link>
                  {(navData?.clubs ?? []).slice(0, 8).map((club) => (
                    <Link
                      key={club.id}
                      to={`/clubs/${club.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8]"
                    >
                      <SafeImage
                        src={club.logo_url ?? undefined}
                        alt={club.name}
                        fallbackLabel={club.short_name || club.name}
                        fallbackVariant="crest"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                      <span className="truncate">{club.short_name || club.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Brands Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggle('brands')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
              >
                <span>Brands</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    expanded === 'brands' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expanded === 'brands' && (
                <div className="ml-3 space-y-1 border-l border-[#EAEAEA] pl-3 pb-2">
                  {(navData?.brands ?? []).map((b) => (
                    <Link
                      key={b.id}
                      to={`/brand/${b.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8]"
                    >
                      <span>{b.name}</span>
                      <span className="text-[11px] text-[#A3A3A3]">{b.product_count}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <NavLink
              to="/about"
              onClick={onClose}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#F8F8F8] text-[#171717]' : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                }`
              }
            >
              About
            </NavLink>

            <NavLink
              to="/contact"
              onClick={onClose}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#F8F8F8] text-[#171717]' : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                }`
              }
            >
              Contact
            </NavLink>
          </div>
        </nav>
      </div>
    </div>
  );
}
