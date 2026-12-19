import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, X } from 'lucide-react';
import { SearchBar } from './SearchBar';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  links: { label: string; to: string }[];
  wishlistCount: number;
}

export function MobileNavigation({ open, onClose, links, wishlistCount }: MobileNavigationProps) {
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
          <SearchBar size="md" onSubmitSearch={(q) => {
            onClose();
            window.location.assign(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
          }} />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {links.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? 'bg-[#F8F8F8] text-[#171717]' : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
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
            </li>
          </ul>
        </nav>

        <div className="border-t border-[#EAEAEA] px-5 py-4">
          <Link
            to="/wishlist"
            onClick={onClose}
            className="flex items-center justify-between rounded-lg border border-[#EAEAEA] px-3.5 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#F8F8F8]"
          >
            <span className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Saved Items
            </span>
            <span className="rounded-full bg-[#F8F8F8] px-2 py-0.5 text-xs font-medium text-[#737373]">
              {wishlistCount}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
