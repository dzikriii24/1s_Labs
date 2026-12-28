import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react';
import { useCms } from '../../contexts/SettingsContext';
import { KOLEKT_MARKETING_CONFIG } from '../../config/kolektMarketing';

export function buildSalesWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '') || '6285156296580';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

const NAV_ANCHORS = [
  { id: 'overview', label: 'Overview' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
];

export function MarketingNavbar({ whatsappNumber }: { whatsappNumber: string }) {
  const { identity } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('overview');

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY + 120;
      for (const item of [...NAV_ANCHORS].reverse()) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(item.id);
          return;
        }
      }
      setActiveId('overview');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const contactHref = buildSalesWhatsAppUrl(
    whatsappNumber,
    KOLEKT_MARKETING_CONFIG.contact.generalInquiryMessage
  );

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/pricing"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5"
          >
            <img
              src={identity.logo_main || '/images/logo-kolekt.png'}
              alt={KOLEKT_MARKETING_CONFIG.brand.productName}
              className="h-5 w-auto object-contain"
            />
            <span className="border-l border-[#EAEAEA] pl-2.5 text-xs font-medium text-[#737373]">
              by 1sLabs
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi KOLEKT">
            {NAV_ANCHORS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#F8F8F8] text-[#171717]'
                      : 'text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={KOLEKT_MARKETING_CONFIG.demo.loginUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
          >
            Coba Demo
            <ArrowUpRight className="h-3.5 w-3.5 text-[#737373]" />
          </a>
          <a
            href={contactHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#171717] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2F2F2F]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Hubungi Kami
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EAEAEA] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_ANCHORS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#EAEAEA] pt-4">
            <a
              href={KOLEKT_MARKETING_CONFIG.demo.loginUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white text-xs font-medium text-[#171717]"
            >
              Coba Demo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#171717] text-xs font-medium text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Hubungi Kami
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export function MarketingFooter({ whatsappNumber }: { whatsappNumber: string }) {
  const { identity } = useCms();
  const year = new Date().getFullYear();
  const waHref = buildSalesWhatsAppUrl(
    whatsappNumber,
    KOLEKT_MARKETING_CONFIG.contact.generalInquiryMessage
  );

  return (
    <footer className="border-t border-[#EAEAEA] bg-[#F8F8F8]">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <img
                src={identity.logo_main || '/images/logo-kolekt.png'}
                alt={KOLEKT_MARKETING_CONFIG.brand.productName}
                className="h-5 w-auto object-contain"
              />
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-[#737373]">
              Universal Product Catalog CMS by 1sLabs
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#525252]">
              {KOLEKT_MARKETING_CONFIG.brand.supportingCopy}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Produk
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525252]">
                <li>
                  <a href="#overview" className="transition-colors hover:text-[#171717]">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition-colors hover:text-[#171717]">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="transition-colors hover:text-[#171717]">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#demo" className="transition-colors hover:text-[#171717]">
                    Demo
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-[#171717]">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Live Showcase
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525252]">
                <li>
                  <Link to="/" className="transition-colors hover:text-[#171717]">
                    Contoh Katalog Publik
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="transition-colors hover:text-[#171717]">
                    Daftar Produk Demo
                  </Link>
                </li>
                <li>
                  <a
                    href={KOLEKT_MARKETING_CONFIG.demo.loginUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#171717]"
                  >
                    Login Admin Demo
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                1sLabs
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525252]">
                <li>
                  <a
                    href={KOLEKT_MARKETING_CONFIG.brand.makerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#171717]"
                  >
                    1sLabs Website
                  </a>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-[#171717]">
                    Contact 1sLabs
                  </Link>
                </li>
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#171717]"
                  >
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#EAEAEA] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center">
          <p>&copy; {year} KOLEKT by 1sLabs. All rights reserved.</p>
          <p>
            Powered by{' '}
            <a
              href={KOLEKT_MARKETING_CONFIG.brand.makerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#171717] hover:underline"
            >
              1sLabs
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
