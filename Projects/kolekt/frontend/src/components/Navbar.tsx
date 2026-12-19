import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Search } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { SearchBar } from './SearchBar';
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
  const { count } = useWishlist();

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

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden w-52 lg:block xl:w-64">
              <SearchBar placeholder="Search catalog..." />
            </div>

            <Link
              to="/search"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717] lg:hidden"
            >
              <Search className="h-[18px] w-[18px]" />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Saved items (${count})`}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#525252] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]"
            >
              <Heart className="h-[18px] w-[18px]" />
              {count > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] font-semibold text-white">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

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

      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        links={NAV_LINKS}
        wishlistCount={count}
      />
    </>
  );
}
