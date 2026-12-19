import { Link } from 'react-router-dom';
import { useSiteSettings } from '../contexts/SettingsContext';
import { isValidExternalUrl } from '../utils/format';

export function Footer() {
  const settings = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EAEAEA] bg-[#F8F8F8]">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center">
              <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-5 w-auto object-contain" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#737373]">
              {settings.platform_tagline || 'A better way to showcase your products.'} A minimalist digital
              product catalog crafted for clean discovery.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">Explore</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#737373]">
                <li>
                  <Link to="/products" className="transition-colors hover:text-[#171717]">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link to="/clubs" className="transition-colors hover:text-[#171717]">
                    Clubs &amp; National Teams
                  </Link>
                </li>
                <li>
                  <Link to="/collections" className="transition-colors hover:text-[#171717]">
                    Collections
                  </Link>
                </li>
                <li>
                  <Link to="/brands" className="transition-colors hover:text-[#171717]">
                    Brands
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="transition-colors hover:text-[#171717]">
                    Saved Items
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">Categories</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#737373]">
                <li>
                  <Link to="/category/football-jerseys" className="transition-colors hover:text-[#171717]">
                    Football Jerseys
                  </Link>
                </li>
                <li>
                  <Link to="/category/national-team-kits" className="transition-colors hover:text-[#171717]">
                    National Team Kits
                  </Link>
                </li>
                <li>
                  <Link to="/category/retro-classics" className="transition-colors hover:text-[#171717]">
                    Retro &amp; Classics
                  </Link>
                </li>
                <li>
                  <Link to="/category/training-lifestyle" className="transition-colors hover:text-[#171717]">
                    Training &amp; Lifestyle
                  </Link>
                </li>
                <li>
                  <Link to="/categories" className="transition-colors hover:text-[#171717]">
                    View All Categories
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">Platform</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#737373]">
                <li>
                  <Link to="/about" className="transition-colors hover:text-[#171717]">
                    About KOLEKT
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-[#171717]">
                    Contact
                  </Link>
                </li>
                {settings.contact_email && (
                  <li>
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="transition-colors hover:text-[#171717]"
                    >
                      {settings.contact_email}
                    </a>
                  </li>
                )}
                {isValidExternalUrl(settings.contact_instagram) && (
                  <li>
                    <a
                      href={settings.contact_instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[#171717]"
                    >
                      Instagram
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#EAEAEA] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center">
          <p>&copy; {year} KOLEKT. All rights reserved.</p>
          <p>
            Powered by{' '}
            <a
              href={settings.contact_website || 'https://1slabs.my.id'}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#171717] transition-opacity hover:opacity-75"
            >
              {settings.platform_developer || '1sLabs'}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
