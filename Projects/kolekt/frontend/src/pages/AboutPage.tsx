import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Layers, MessageCircle, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { useCms } from '../contexts/SettingsContext';
import { SafeImage } from '../components/SafeImage';
import { isValidExternalUrl } from '../utils/format';

interface CatalogCounts {
  clubs: number;
  national_teams: number;
  categories: number;
  brands: number;
  collections: number;
  products: number;
}

const PRINCIPLES = [
  {
    index: '01',
    icon: Sparkles,
    title: 'Catalog First, Not Cluttered Marketplace',
    body: 'KOLEKT puts every product front and center—free from noisy banners, popups, or checkout friction—so visitors can explore and compare pieces with clarity.',
  },
  {
    index: '02',
    icon: ShieldCheck,
    title: 'Curated Football Jersey Archive',
    body: 'Our debut release spotlights iconic international clubs and national teams, organized by season, kit edition, manufacturer, and verified product specifications.',
  },
  {
    index: '03',
    icon: Ruler,
    title: 'Master Size Charts & Dynamic Specs',
    body: 'Multi-angle zoom galleries pair with configurable brand-level size charts and dynamic attribute tables that adapt automatically to any product type.',
  },
  {
    index: '04',
    icon: MessageCircle,
    title: 'Direct WhatsApp Ordering',
    body: 'Visitors select their exact size and quantity and connect directly to our official WhatsApp with pre-filled product details—fast, personal, and effortless.',
  },
];

const FUTURE_CATEGORIES = [
  { name: 'Fashion & Apparel', detail: 'Tailored garments, outerwear, and seasonal lookbooks' },
  { name: 'Sportswear & Jerseys', detail: 'Club kits, retro editions, and national team collections' },
  { name: 'Perfume & Fragrance', detail: 'Volume, concentration, and olfactory note pyramids' },
  { name: 'Accessories & Lifestyle', detail: 'Footwear, headwear, leather goods, and everyday objects' },
  { name: 'Electronics & Audio', detail: 'Hardware specs, finishes, and studio equipment' },
  { name: 'Furniture & Objects', detail: 'Dimensions, materials, and architectural pieces' },
];

export function AboutPage() {
  const { settings, pages, contact } = useCms();
  const pageMeta = pages.about;

  useSeo({
    title: pageMeta?.seo_title || 'About KOLEKT',
    description:
      pageMeta?.seo_description ||
      'KOLEKT is a modern digital product catalog platform by 1sLabs, designed for clean, distraction-free visual product discovery.',
  });

  const [counts, setCounts] = useState<CatalogCounts | null>(null);
  const layout = pageMeta?.layout_settings || {};
  const showStats = layout.show_stats !== false;
  const showPrinciples = layout.show_principles !== false;
  const showArchitecture = layout.show_architecture !== false;
  const showCallout = layout.show_callout !== false;

  useEffect(() => {
    const controller = new AbortController();
    catalogApi
      .getHealth(controller.signal)
      .then((res) => {
        if (res.counts) setCounts(res.counts);
      })
      .catch(() => {
        // Silent fallback if offline
      });
    return () => controller.abort();
  }, []);

  const stats = [
    { label: 'Published Jerseys', value: counts ? String(counts.products) : '—', to: '/products' },
    { label: 'Football Clubs', value: counts ? String(counts.clubs) : '—', to: '/clubs?type=club' },
    {
      label: 'National Teams',
      value: counts ? String(counts.national_teams) : '—',
      to: '/clubs?type=national_team',
    },
    { label: 'Kit Brands', value: counts ? String(counts.brands) : '—', to: '/brands' },
  ];

  return (
    <div className="pb-20">
      {/* 1. Editorial Hero Split */}
      <section className="mx-auto max-w-[1280px] px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#525252]">
              {(layout.badge as string) || 'About KOLEKT'}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
              {pageMeta?.title || 'A better way to showcase your products.'}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525252]">
              {pageMeta?.description ||
                'KOLEKT is a modern digital product catalog platform developed by 1sLabs. Built around intentional whitespace, disciplined typography, and structured product data, KOLEKT gives physical collections the clean editorial presentation they deserve.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
              >
                Explore Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/clubs"
                className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                Browse Clubs
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
              <div className="aspect-[16/10] w-full">
                <SafeImage
                  src={pageMeta?.cover_image_url || '/images/banner-studio-rack.jpg'}
                  alt="KOLEKT Editorial Studio Lookbook"
                  loading="eager"
                  fallbackVariant="banner"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Catalog Numbers Strip */}
      {showStats && (
      <section className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-[#EAEAEA] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {stats.map((stat, idx) => (
            <Link
              key={stat.label}
              to={stat.to}
              className={`group flex flex-col justify-between p-6 transition-colors hover:bg-white ${
                idx % 2 === 0 ? 'border-r border-[#EAEAEA] sm:border-r-0' : ''
              }`}
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#737373]">
                {stat.label}
              </span>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-bold tracking-tight text-[#171717]">{stat.value}</span>
                <ArrowRight className="h-4 w-4 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
              </div>
            </Link>
          ))}
        </div>
      </section>
      )}

      {/* 3. Design & Platform Principles */}
      {showPrinciples && (
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
            Philosophy
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Designed for clarity, built to scale.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#737373]">
            Every interaction inside KOLEKT follows the 1sLabs design standard—minimal surfaces, crisp
            hierarchy, and zero visual noise.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8] sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-[#171717]">
                      <Icon className="h-[18px] w-[18px] stroke-[1.6]" />
                    </div>
                    <span className="text-xs font-semibold tracking-widest text-[#A3A3A3]">
                      {item.index}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-[#171717]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#737373]">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* 4. Universal Product Architecture Section */}
      {showArchitecture && (
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
              <div className="inline-flex w-fit items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
                <Layers className="h-3.5 w-3.5" />
                Universal Architecture
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                Starting with football jerseys. Ready for any physical catalog.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                While our initial showcase is dedicated to football club and national team jerseys,
                KOLEKT’s underlying schema supports dynamic attributes, configurable size charts, and
                brand directories for diverse retail categories.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FUTURE_CATEGORIES.map((cat) => (
                  <div
                    key={cat.name}
                    className="rounded-xl border border-[#EAEAEA] bg-white px-4 py-3"
                  >
                    <p className="text-xs font-semibold text-[#171717]">{cat.name}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#737373]">{cat.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 sm:p-6 lg:col-span-5 lg:grid-cols-1">
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#EAEAEA] bg-white lg:aspect-[16/10]">
                <SafeImage
                  src="/images/collection-away.jpg"
                  alt="Minimalist away jersey presentation"
                  fallbackVariant="banner"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#EAEAEA] bg-white lg:aspect-[16/10]">
                <SafeImage
                  src="/images/banner-heritage.jpg"
                  alt="Heritage football apparel archive"
                  fallbackVariant="banner"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 5. Powered by 1sLabs Closing Callout */}
      {showCallout && (
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#171717] bg-[#171717] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
              Powered by 1sLabs
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              {(layout.callout_title as string) || 'Want to showcase your collection on KOLEKT?'}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/75">
              {(layout.callout_subtitle as string) ||
                'Reach out to the 1sLabs team for catalog partnerships, custom brand storefronts, or product inquiries.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#EAEAEA]"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            {(isValidExternalUrl(contact.website_url) || isValidExternalUrl(settings.contact_website)) && (
              <a
                href={contact.website_url || settings.contact_website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white"
              >
                {contact.website_label || '1sLabs.my.id'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
