import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { SearchModal } from './SearchModal';
import { MobileNavigation } from './MobileNavigation';

const NAV_LINKS = [
  { label: 'Catalog', to: '/products' },
  { label: 'Categories', to: '/categories' },
  { label: 'Collections', to: '/collections' },
  { label: 'Clubs', to: '/clubs' },
  { label: 'Brands', to: '/brands' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex shrink-0 items-center" aria-label="KOLEKT Homepage">
              <img
                src="/images/logo-kolekt.png"
                alt="KOLEKT"
                className="h-[22px] w-auto object-contain sm:h-6"
              />
            </Link>

            <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive ? 'text-[#171717]' : 'text-[#737373] hover:text-[#171717]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop Search Modal Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="hidden h-9 w-56 items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 text-xs text-[#737373] transition-colors hover:border-[#D4D4D4] hover:bg-white hover:text-[#171717] lg:flex xl:w-64"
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
        links={NAV_LINKS}
      />
    </>
  );
}
