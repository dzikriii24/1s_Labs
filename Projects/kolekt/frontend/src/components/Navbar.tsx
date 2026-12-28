import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Search } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { SafeImage } from './SafeImage';
import { SearchModal } from './SearchModal';
import { MobileNavigation } from './MobileNavigation';
import type { NavigationPayload, PublicNavItem } from '../types/catalog';

type DropdownKey = string;

const FALLBACK_NAV_ITEMS: PublicNavItem[] = [
  { id: 1, parent_id: null, column_group: null, label: 'Catalog', url: '/products', target_type: 'products', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'catalog_master', sort_order: 1, children: [] },
  { id: 2, parent_id: null, column_group: null, label: 'Categories', url: '/categories', target_type: 'categories', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'categories', sort_order: 2, children: [] },
  { id: 3, parent_id: null, column_group: null, label: 'Collections', url: '/collections', target_type: 'collections', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'collections', sort_order: 3, children: [] },
  { id: 4, parent_id: null, column_group: null, label: 'Clubs', url: '/clubs', target_type: 'clubs', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'clubs', sort_order: 4, children: [] },
  { id: 5, parent_id: null, column_group: null, label: 'Brands', url: '/brands', target_type: 'brands', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'brands', sort_order: 5, children: [] },
  { id: 6, parent_id: null, column_group: null, label: 'About', url: '/about', target_type: 'about', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'none', sort_order: 6, children: [] },
  { id: 7, parent_id: null, column_group: null, label: 'Contact', url: '/contact', target_type: 'contact', is_external: false, open_new_tab: false, icon: null, dropdown_type: 'none', sort_order: 7, children: [] },
];

export function Navbar() {
  const { pathname, search } = useLocation();
  const { identity, navbar, theme, features, navbarItems } = useCms();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [collectionsVisibleCount, setCollectionsVisibleCount] = useState(12);
  const [navData, setNavData] = useState<NavigationPayload | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    catalogApi
      .getNavigation(controller.signal)
      .then((res) => setNavData(res))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setActiveDropdownId(null);
  }, [pathname, search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (!features.search_enabled || !navbar.show_search) return;
        e.preventDefault();
        setActiveDropdownId(null);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setActiveDropdownId(null);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDropdownId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [features.search_enabled, navbar.show_search]);

  const openMenu = (id: number) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveDropdownId((prev) => {
      if (prev !== id) setCollectionsVisibleCount(12);
      return id;
    });
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveDropdownId(null);
      setCollectionsVisibleCount(12);
    }, 140);
  };

  const closeImmediately = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveDropdownId(null);
    setCollectionsVisibleCount(12);
  };

  // Filter out nav items pointing to disabled features/directories
  const rawItems = navbarItems && navbarItems.length > 0 ? navbarItems : FALLBACK_NAV_ITEMS;
  const visibleItems = rawItems.filter((item) => {
    if (!features.categories_directory_enabled && (item.url === '/categories' || item.target_type === 'categories')) return false;
    if (!features.collections_directory_enabled && (item.url === '/collections' || item.target_type === 'collections')) return false;
    if (!features.clubs_directory_enabled && (item.url === '/clubs' || item.target_type === 'clubs')) return false;
    if (!features.brands_directory_enabled && (item.url === '/brands' || item.target_type === 'brands')) return false;
    if (!features.about_page_enabled && (item.url === '/about' || item.target_type === 'about')) return false;
    if (!features.contact_page_enabled && (item.url === '/contact' || item.target_type === 'contact')) return false;
    return true;
  });

  const navBg = navbar.bg_color || theme.navbar_bg_color || '#FFFFFF';
  const showSearch = features.search_enabled !== false && navbar.show_search !== false;

  return (
    <>
      <header
        ref={headerRef}
        className={`${navbar.sticky !== false ? 'sticky top-0' : ''} z-40 border-b backdrop-blur-sm`}
        style={{
          backgroundColor: navBg.startsWith('#') && navBg.toLowerCase() === '#ffffff' ? 'rgba(255,255,255,0.95)' : navBg,
          borderColor: theme.border_color || '#EAEAEA',
        }}
      >
        <div
          className="mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
          style={{
            maxWidth: theme.max_width || '1280px',
            height: theme.navbar_height || '64px',
          }}
        >
          <div className={`flex items-center gap-8 ${navbar.alignment === 'center' ? 'flex-1 justify-between' : ''}`}>
            <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${identity.site_name || 'KOLEKT'} Homepage`}>
              {navbar.show_logo !== false && (
                <img
                  src={identity.logo_main || '/images/logo-kolekt.png'}
                  alt={identity.site_name || 'KOLEKT'}
                  className="h-[22px] w-auto object-contain sm:h-6"
                />
              )}
              {navbar.show_site_name && (
                <span className="text-sm font-bold tracking-tight" style={{ color: theme.text_primary_color }}>
                  {identity.site_name || 'KOLEKT'}
                </span>
              )}
            </Link>

            <nav
              className={`hidden items-center gap-1 md:flex ${
                navbar.alignment === 'right' ? 'ml-auto' : navbar.alignment === 'center' ? 'mx-auto' : ''
              }`}
              aria-label="Main navigation"
            >
              {visibleItems.map((item) => {
                const hasDropdown: DropdownKey | null =
                  item.dropdown_type !== 'none'
                    ? item.dropdown_type
                    : item.children.length > 0
                      ? 'custom'
                      : null;

                if (!hasDropdown) {
                  if (item.is_external) {
                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        target={item.open_new_tab ? '_blank' : undefined}
                        rel={item.open_new_tab ? 'noopener noreferrer' : undefined}
                        onMouseEnter={closeImmediately}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-[#737373] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]"
                      >
                        {item.label}
                      </a>
                    );
                  }
                  return (
                    <NavLink
                      key={item.id}
                      to={item.url}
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

                const isOpen = activeDropdownId === item.id;
                const widthCls =
                  hasDropdown === 'catalog_master'
                    ? 'w-[540px]'
                    : hasDropdown === 'clubs'
                      ? 'w-[560px]'
                      : hasDropdown === 'collections'
                        ? 'w-[640px]'
                        : 'w-72';

                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => openMenu(item.id)}
                    onMouseLeave={scheduleClose}
                  >
                    <div className="flex items-center">
                      {item.is_external ? (
                        <a
                          href={item.url}
                          target={item.open_new_tab ? '_blank' : undefined}
                          rel={item.open_new_tab ? 'noopener noreferrer' : undefined}
                          onClick={closeImmediately}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isOpen ? 'bg-[#F8F8F8] text-[#171717]' : 'text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#171717]' : 'text-[#A3A3A3]'}`} />
                        </a>
                      ) : (
                        <NavLink
                          to={item.url}
                          onClick={closeImmediately}
                          className={({ isActive }) =>
                            `inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                              isOpen || isActive ? 'bg-[#F8F8F8] text-[#171717]' : 'text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]'
                            }`
                          }
                        >
                          <span>{item.label}</span>
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#171717]' : 'text-[#A3A3A3]'}`} />
                        </NavLink>
                      )}
                    </div>

                    {isOpen && (
                      <div className={`absolute left-0 top-full pt-2 ${widthCls}`}>
                        <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-xl">
                          {/* Custom Child Dropdown */}
                          {hasDropdown === 'custom' && (
                            <div className="p-2">
                              <ul className="space-y-0.5">
                                {item.children.map((child) => (
                                  <li key={child.id}>
                                    {child.is_external ? (
                                      <a
                                        href={child.url}
                                        target={child.open_new_tab ? '_blank' : undefined}
                                        rel={child.open_new_tab ? 'noopener noreferrer' : undefined}
                                        onClick={closeImmediately}
                                        className="block rounded-lg px-3 py-2 text-xs font-medium text-[#171717] hover:bg-[#F8F8F8]"
                                      >
                                        {child.label}
                                      </a>
                                    ) : (
                                      <Link
                                        to={child.url}
                                        onClick={closeImmediately}
                                        className="block rounded-lg px-3 py-2 text-xs font-medium text-[#171717] hover:bg-[#F8F8F8]"
                                      >
                                        {child.label}
                                      </Link>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* 1. CATALOG MASTER DROPDOWN */}
                          {hasDropdown === 'catalog_master' && (
                            <div>
                              <div className="grid grid-cols-3 gap-6 p-5">
                                <div>
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Categories
                                  </p>
                                  <ul className="space-y-1">
                                    <li>
                                      <Link to="/products" onClick={closeImmediately} className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F8F8]">
                                        All Products
                                      </Link>
                                    </li>
                                    {(navData?.categories ?? []).map((cat) => (
                                      <li key={cat.id}>
                                        <Link to={`/category/${cat.slug}`} onClick={closeImmediately} className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]">
                                          <span className="truncate">{cat.name}</span>
                                          {cat.product_count > 0 && <span className="text-[11px] text-[#A3A3A3]">{cat.product_count}</span>}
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
                                        <Link to={`/products?type=${encodeURIComponent(type)}`} onClick={closeImmediately} className="block rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]">
                                          {type}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Seasons
                                  </p>
                                  <ul className="space-y-1">
                                    {(navData?.seasons ?? []).map((season) => (
                                      <li key={season}>
                                        <Link to={`/products?season=${encodeURIComponent(season)}`} onClick={closeImmediately} className="block rounded-lg px-2.5 py-1.5 text-xs text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]">
                                          {season}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link to="/products" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline">
                                  Explore full product catalog
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 2. CATEGORIES DROPDOWN */}
                          {hasDropdown === 'categories' && (
                            <div>
                              <div className="p-2.5">
                                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                  Product Categories
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                  {(navData?.categories ?? []).map((cat) => (
                                    <li key={cat.id}>
                                      <Link to={`/category/${cat.slug}`} onClick={closeImmediately} className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F8F8F8]">
                                        <span>{cat.name}</span>
                                        <span className="text-[11px] font-normal text-[#A3A3A3]">{cat.product_count} {cat.product_count === 1 ? 'item' : 'items'}</span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link to="/categories" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline">
                                  All categories
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 3. COLLECTIONS DROPDOWN */}
                          {hasDropdown === 'collections' && (() => {
                            const allCollections = navData?.collections ?? [];
                            const visibleCollections = allCollections.slice(0, collectionsVisibleCount);
                            const remainingCount = Math.max(0, allCollections.length - visibleCollections.length);

                            return (
                              <div>
                                <div className="p-5">
                                  <div className="mb-3 flex items-center justify-between">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                      Curated Collections
                                    </p>
                                    <span className="text-[11px] text-[#A3A3A3]">
                                      {visibleCollections.length} of {allCollections.length}
                                    </span>
                                  </div>

                                  <div className="max-h-[55vh] overflow-y-auto pr-1">
                                    <div className="grid grid-cols-3 gap-1.5">
                                      {visibleCollections.map((col) => (
                                        <Link
                                          key={col.id}
                                          to={`/collections/${col.slug}`}
                                          onClick={closeImmediately}
                                          className="flex items-center justify-between gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-colors hover:border-[#EAEAEA] hover:bg-[#F8F8F8]"
                                        >
                                          <div className="flex min-w-0 items-center gap-2">
                                            {(col.logo_url || col.image_url) && (
                                              <SafeImage
                                                src={col.logo_url || col.image_url || undefined}
                                                alt={col.name}
                                                fallbackLabel={col.short_name || col.name}
                                                fallbackVariant="crest"
                                                className="h-5 w-5 shrink-0 rounded object-contain"
                                              />
                                            )}
                                            <div className="min-w-0">
                                              <p className="truncate text-xs font-medium text-[#171717]">{col.name}</p>
                                              {col.subtitle && (
                                                <p className="truncate text-[10px] text-[#737373]">{col.subtitle}</p>
                                              )}
                                            </div>
                                          </div>
                                          <span className="shrink-0 text-[11px] text-[#A3A3A3]">{col.product_count}</span>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                  <Link to="/collections" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline">
                                    All collections ({allCollections.length})
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>

                                  {remainingCount > 0 ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCollectionsVisibleCount((prev) => prev + 12);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full border border-[#D4D4D4] bg-white px-3 py-1 text-[11px] font-medium text-[#171717] transition-colors hover:border-[#171717]"
                                    >
                                      Load more ({remainingCount} left)
                                    </button>
                                  ) : allCollections.length > 12 ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCollectionsVisibleCount(12);
                                      }}
                                      className="text-[11px] font-medium text-[#737373] hover:text-[#171717] hover:underline"
                                    >
                                      Show less
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })()}

                          {/* 4. CLUBS & NATIONAL TEAMS DROPDOWN */}
                          {hasDropdown === 'clubs' && (
                            <div>
                              <div className="grid grid-cols-12 gap-5 p-5">
                                <div className="col-span-7">
                                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                    Football Clubs
                                  </p>
                                  <div className="grid grid-cols-2 gap-1">
                                    {(navData?.clubs ?? []).slice(0, 10).map((club) => (
                                      <Link key={club.id} to={`/clubs/${club.slug}`} onClick={closeImmediately} className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F8F8F8]">
                                        <SafeImage src={club.logo_url ?? undefined} alt={club.name} fallbackLabel={club.short_name || club.name} fallbackVariant="crest" className="h-5 w-5 shrink-0 object-contain" />
                                        <span className="truncate text-xs font-medium text-[#171717]">{club.short_name || club.name}</span>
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
                                      <Link key={team.id} to={`/clubs/${team.slug}`} onClick={closeImmediately} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F8F8F8]">
                                        <span className="flex min-w-0 items-center gap-2">
                                          <SafeImage src={team.logo_url ?? undefined} alt={team.name} fallbackLabel={team.name} fallbackVariant="crest" className="h-4 w-5 shrink-0 rounded-[2px] object-contain" />
                                          <span className="truncate text-xs font-medium text-[#171717]">{team.name}</span>
                                        </span>
                                        {team.product_count > 0 && <span className="text-[11px] text-[#A3A3A3]">{team.product_count}</span>}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link to="/clubs?type=club" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline">
                                  All clubs ({navData?.clubs.length ?? 14})
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                                <Link to="/clubs?type=national_team" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] hover:text-[#171717] hover:underline">
                                  All national teams ({navData?.national_teams.length ?? 9})
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* 5. BRANDS DROPDOWN */}
                          {hasDropdown === 'brands' && (
                            <div>
                              <div className="p-2.5">
                                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                  Kit Manufacturers &amp; Brands
                                </p>
                                <ul className="mt-1 space-y-0.5">
                                  {(navData?.brands ?? []).map((brand) => (
                                    <li key={brand.id}>
                                      <Link to={`/brand/${brand.slug}`} onClick={closeImmediately} className="flex items-center justify-between rounded-lg px-2.5 py-2 transition-colors hover:bg-[#F8F8F8]">
                                        <div className="flex items-center gap-2.5">
                                          <div className="flex h-7 w-9 shrink-0 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#F8F8F8] p-1">
                                            <SafeImage src={brand.logo_url ?? undefined} alt={brand.name} fallbackLabel={brand.name} fallbackVariant="crest" className="h-full w-full object-contain" />
                                          </div>
                                          <div>
                                            <p className="text-xs font-medium text-[#171717]">{brand.name}</p>
                                            {brand.country && <p className="text-[11px] text-[#737373]">{brand.country}</p>}
                                          </div>
                                        </div>
                                        <span className="text-[11px] text-[#A3A3A3]">{brand.product_count} {brand.product_count === 1 ? 'item' : 'items'}</span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-2.5">
                                <Link to="/brands" onClick={closeImmediately} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171717] hover:underline">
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
            {navbar.show_contact_button && features.contact_page_enabled !== false && (
              <Link
                to="/contact"
                className="hidden rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:inline-flex"
                style={{
                  backgroundColor: theme.button_bg_color || '#171717',
                  color: theme.button_text_color || '#FFFFFF',
                  borderRadius: theme.button_radius || '8px',
                }}
              >
                Contact
              </Link>
            )}

            {showSearch && (
              <>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search catalog"
                  className="hidden h-9 w-52 items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 text-xs text-[#737373] transition-colors hover:border-[#D4D4D4] hover:bg-white hover:text-[#171717] lg:flex xl:w-60"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Search className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{navbar.search_placeholder || 'Search catalog...'}</span>
                  </span>
                  <kbd className="rounded border border-[#E2E2E2] bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#737373]">
                    ⌘K
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Open search"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717] lg:hidden"
                >
                  <Search className="h-[18px] w-[18px]" />
                </button>
              </>
            )}

            {navbar.show_mobile_menu !== false && (
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#171717] transition-colors hover:bg-[#F8F8F8] md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {showSearch && <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />}

      {navbar.show_mobile_menu !== false && (
        <MobileNavigation
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onOpenSearch={() => {
            setMobileOpen(false);
            if (showSearch) setSearchOpen(true);
          }}
          navData={navData}
          items={visibleItems}
          showSearch={showSearch}
        />
      )}
    </>
  );
}
