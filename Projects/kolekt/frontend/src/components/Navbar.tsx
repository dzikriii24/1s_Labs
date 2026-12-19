import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Search } from 'lucide-react';
import { catalogApi } from '../services/api';
import { SafeImage } from './SafeImage';
import { SearchModal } from './SearchModal';
import { MobileNavigation } from './MobileNavigation';
import type { NavigationPayload } from '../types/catalog';

type DropdownKey = 'catalog' | 'categories' | 'collections' | 'clubs' | 'brands';

const NAV_ITEMS: { key?: DropdownKey; label: string; to: string }[] = [
  { key: 'catalog', label: 'Catalog', to: '/products' },
  { key: 'categories', label: 'Categories', to: '/categories' },
  { key: 'collections', label: 'Collections', to: '/collections' },
  { key: 'clubs', label: 'Clubs', to: '/clubs' },
  { key: 'brands', label: 'Brands', to: '/brands' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { pathname, search } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<DropdownKey | null>(null);
  const [navData, setNavData] = useState<NavigationPayload | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Load dynamic master data for dropdowns once
  useEffect(() => {
    const controller = new AbortController();
    catalogApi
      .getNavigation(controller.signal)
      .then((res) => setNavData(res))
      .catch(() => {
        // Silent fallback if offline
      });
    return () => controller.abort();
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    setActiveDropdown(null);
  }, [pathname, search]);

  // Global keyboard shortcuts (Cmd/Ctrl+K for search, Esc for dropdown)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveDropdown(null);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setActiveDropdown(null);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const openMenu = (key: DropdownKey) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveDropdown(key);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveDropdown(null);
    }, 140);
  };

  const closeImmediately = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveDropdown(null);
  };

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex shrink-0 items-center" aria-label="KOLEKT Homepage">
              <img
                src="/images/logo-kolekt.png"
                alt="KOLEKT"
                className="h-[22px] w-auto object-contain sm:h-6"
              />
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                if (!item.key) {
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onMouseEnter={closeImmediately}
                      className={({ isActive }) =>
                        `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive ? 'text-[#171717]' : 'text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  );
                }

                const key = item.key;
                const isOpen = activeDropdown === key;

                return (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={() => openMenu(key)}
                    onMouseLeave={scheduleClose}
                  >
                    <div className="flex items-center">
                      <NavLink
                        to={item.to}
                        onClick={closeImmediately}
                        className={({ isActive }) =>
                          `inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isOpen || isActive
                              ? 'bg-[#F8F8F8] text-[#171717]'
                              : 'text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]'
                          }`
                        }
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#171717]' : 'text-[#A3A3A3]'
                          }`}
                        />
                      </NavLink>
                    </div>

                    {/* Dropdown Panels */}
                    {isOpen && (
                      <div
                        className={`absolute left-0 top-full pt-2 ${
                          key === 'catalog'
                            ? 'w-[540px]'
                            : key === 'clubs'
                              ? 'w-[560px]'
                              : 'w-72'
                        }`}
                      >
                        <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-xl">
                          {/* 1. CATALOG MASTER DROPDOWN */}
                          {key === 'catalog' && (
                            <div>
                              <div className="grid grid-cols-3 gap-6 p-5">
                                <div>
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Categories
                                  </p>
                                  <ul className="space-y-1">
                                    <li>
                                      <Link
                                        to="/products"
                                        onClick={closeImmediately}
                                        className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F8F8]"
                                      >
                                        All Products
                                      </Link>
                                    </li>
                                    {(navData?.categories ?? []).map((cat) => (
                                      <li key={cat.id}>
                                        <Link
                                          to={`/category/${cat.slug}`}
                                          onClick={closeImmediately}
                                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]"
                                        >
                                          <span className="truncate">{cat.name}</span>
                                          {cat.product_count > 0 && (
                                            <span className="text-[11px] text-[#A3A3A3]">{cat.product_count}</span>
                                          )}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Kit Types
                                  </p>
                                  <ul className="space-y-1">
                                    {(navData?.product_types ?? []).map((type) => (
                                      <li key={type}>
                                        <Link
                                          to={`/products?type=${encodeURIComponent(type)}`}
                                          onClick={closeImmediately}
                                          className="block rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]"
                                        >
                                          {type}
                                        </Link>
                                      </li>
                                    ))}
                                    {(!navData || navData.product_types.length === 0) && (
                                      <li className="px-2.5 py-1.5 text-xs text-[#A3A3A3]">Loading types...</li>
                                    )}
                                  </ul>
                                </div>

                                <div>
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Seasons
                                  </p>
                                  <ul className="space-y-1">
                                    {(navData?.seasons ?? []).map((season) => (
                                      <li key={season}>
                                        <Link
                                          to={`/products?season=${encodeURIComponent(season)}`}
                                          onClick={closeImmediately}
                                          className="block rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]"
                                        >
                                          {season}
                                        </Link>
                                      </li>
                                    ))}
                                    {(!navData || navData.seasons.length === 0) && (
                                      <li className="px-2.5 py-1.5 text-xs text-[#A3A3A3]">Loading seasons...</li>
                                    )}
                                  </ul>
                                </div>
                              </div>

                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link
                                  to="/products"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline"
                                >
                                  Explore full product catalog
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 2. CATEGORIES DROPDOWN */}
                          {key === 'categories' && (
                            <div>
                              <div className="p-2.5">
                                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                  Product Categories
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                  {(navData?.categories ?? []).map((cat) => (
                                    <li key={cat.id}>
                                      <Link
                                        to={`/category/${cat.slug}`}
                                        onClick={closeImmediately}
                                        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F8F8F8]"
                                      >
                                        <span>{cat.name}</span>
                                        <span className="text-[11px] font-normal text-[#A3A3A3]">
                                          {cat.product_count} {cat.product_count === 1 ? 'item' : 'items'}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link
                                  to="/categories"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline"
                                >
                                  All categories
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 3. COLLECTIONS DROPDOWN */}
                          {key === 'collections' && (
                            <div>
                              <div className="p-2.5">
                                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                  Curated Collections
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                  {(navData?.collections ?? []).map((col) => (
                                    <li key={col.id}>
                                      <Link
                                        to={`/collections/${col.slug}`}
                                        onClick={closeImmediately}
                                        className="flex items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-[#F8F8F8]"
                                      >
                                        <div>
                                          <p className="text-xs font-medium text-[#171717]">{col.name}</p>
                                          {col.subtitle && (
                                            <p className="text-[11px] text-[#737373]">{col.subtitle}</p>
                                          )}
                                        </div>
                                        <span className="text-[11px] text-[#A3A3A3]">
                                          {col.product_count}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link
                                  to="/collections"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline"
                                >
                                  All collections
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 4. CLUBS & NATIONAL TEAMS DROPDOWN */}
                          {key === 'clubs' && (
                            <div>
                              <div className="grid grid-cols-12 gap-5 p-5">
                                <div className="col-span-7">
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Football Clubs
                                  </p>
                                  <div className="grid grid-cols-2 gap-1">
                                    {(navData?.clubs ?? []).slice(0, 10).map((club) => (
                                      <Link
                                        key={club.id}
                                        to={`/clubs/${club.slug}`}
                                        onClick={closeImmediately}
                                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F8F8F8]"
                                      >
                                        <SafeImage
                                          src={club.logo_url ?? undefined}
                                          alt={club.name}
                                          fallbackLabel={club.short_name || club.name}
                                          fallbackVariant="crest"
                                          className="h-5 w-5 shrink-0 object-contain"
                                        />
                                        <span className="truncate text-xs font-medium text-[#171717]">
                                          {club.short_name || club.name}
                                        </span>
                                      </Link>
                                    ))}
                                  </div>
                                </div>

                                <div className="col-span-5 border-l border-[#EAEAEA] pl-5">
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    National Teams
                                  </p>
                                  <div className="space-y-1">
                                    {(navData?.national_teams ?? []).slice(0, 6).map((team) => (
                                      <Link
                                        key={team.id}
                                        to={`/clubs/${team.slug}`}
                                        onClick={closeImmediately}
                                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F8F8F8]"
                                      >
                                        <span className="flex min-w-0 items-center gap-2">
                                          <SafeImage
                                            src={team.logo_url ?? undefined}
                                            alt={team.name}
                                            fallbackLabel={team.name}
                                            fallbackVariant="crest"
                                            className="h-4 w-5 shrink-0 rounded-[2px] object-contain"
                                          />
                                          <span className="truncate text-xs font-medium text-[#171717]">
                                            {team.name}
                                          </span>
                                        </span>
                                        {team.product_count > 0 && (
                                          <span className="text-[11px] text-[#A3A3A3]">
                                            {team.product_count}
                                          </span>
                                        )}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link
                                  to="/clubs?type=club"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline"
                                >
                                  All clubs ({navData?.clubs.length ?? 14})
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                                <Link
                                  to="/clubs?type=national_team"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717] hover:underline"
                                >
                                  All national teams ({navData?.national_teams.length ?? 9})
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 5. BRANDS DROPDOWN */}
                          {key === 'brands' && (
                            <div>
                              <div className="p-2.5">
                                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                  Kit Manufacturers &amp; Brands
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                  {(navData?.brands ?? []).map((brand) => (
                                    <li key={brand.id}>
                                      <Link
                                        to={`/brand/${brand.slug}`}
                                        onClick={closeImmediately}
                                        className="flex items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-[#F8F8F8]"
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <div className="flex h-7 w-9 shrink-0 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#F8F8F8] p-1">
                                            <SafeImage
                                              src={brand.logo_url ?? undefined}
                                              alt={brand.name}
                                              fallbackLabel={brand.name}
                                              fallbackVariant="crest"
                                              className="h-full w-full object-contain"
                                            />
                                          </div>
                                          <div>
                                            <p className="text-xs font-medium text-[#171717]">{brand.name}</p>
                                            {brand.country && (
                                              <p className="text-[11px] text-[#737373]">{brand.country}</p>
                                            )}
                                          </div>
                                        </div>
                                        <span className="text-[11px] text-[#A3A3A3]">
                                          {brand.product_count} {brand.product_count === 1 ? 'item' : 'items'}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link
                                  to="/brands"
                                  onClick={closeImmediately}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline"
                                >
                                  All brands
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop Search Modal Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="hidden h-9 w-52 items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 text-xs text-[#737373] transition-colors hover:border-[#D4D4D4] hover:bg-white hover:text-[#171717] lg:flex xl:w-60"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Search catalog...</span>
              </span>
              <kbd className="rounded border border-[#E2E2E2] bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#737373]">
                ⌘K
              </kbd>
            </button>

            {/* Tablet & Mobile Search Modal Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717] lg:hidden"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#171717] transition-colors hover:bg-[#F8F8F8] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenSearch={() => {
          setMobileOpen(false);
          setSearchOpen(true);
        }}
        navData={navData}
      />
    </>
  );
}
