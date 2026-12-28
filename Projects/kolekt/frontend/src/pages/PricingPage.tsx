import { useMemo } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Layers,
  LayoutGrid,
  MessageCircle,
  Package,
  Palette,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { KOLEKT_MARKETING_CONFIG } from '../config/kolektMarketing';
import {
  buildSalesWhatsAppUrl,
  MarketingFooter,
  MarketingNavbar,
} from '../components/pricing/MarketingShell';
import {
  AdminShowcaseSection,
  DemoAccessSection,
  InteractiveProductPreview,
} from '../components/pricing/ProductShowcaseSection';
import { FaqSection, PricingPackagesSection } from '../components/pricing/PricingSection';

const BENEFIT_ICONS = [Sparkles, Layers, LayoutGrid, Globe, Wrench, RefreshCw];

export default function PricingPage() {
  const { contact } = useCms();
  const whatsappNumber =
    (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ||
    contact.whatsapp_number ||
    KOLEKT_MARKETING_CONFIG.contact.defaultWhatsappNumber;

  const faqJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: KOLEKT_MARKETING_CONFIG.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }),
    []
  );

  useSeo({
    title: KOLEKT_MARKETING_CONFIG.seo.title,
    description: KOLEKT_MARKETING_CONFIG.seo.description,
    image: KOLEKT_MARKETING_CONFIG.seo.ogImage,
    jsonLd: faqJsonLd,
  });

  const { hero, benefits, featureGroups, industries, additionalIndustries, howItWorks, finalCta, demo } =
    KOLEKT_MARKETING_CONFIG;
  const flowIcons = [Package, MessageCircle, Server, LayoutGrid];

  const contactWaHref = buildSalesWhatsAppUrl(
    whatsappNumber,
    KOLEKT_MARKETING_CONFIG.contact.generalInquiryMessage
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-white text-[#171717] antialiased">
      <MarketingNavbar whatsappNumber={whatsappNumber} />

      <main>
        {/* 0. AMBIENT AUTOPLAY SHOWCASE VIDEO (NON-INTERACTIVE, SILENT, ABOVE HERO) */}
        <section
          aria-hidden="true"
          className="relative w-full overflow-hidden border-b border-[#EAEAEA] bg-[#F8FAFC] select-none pointer-events-none"
        >
          <div className="relative mx-auto w-full max-w-[1600px]">
            <video
              src="/videos/kolekt-product-demo.mp4"
              poster="/videos/kolekt-demo-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              controls={false}
              controlsList="nodownload nofullscreen noremoteplayback"
              tabIndex={-1}
              className="block aspect-video w-full object-cover pointer-events-none select-none"
            />
            {/* Transparent interaction shield & subtle bottom blend into hero */}
            <div className="absolute inset-0 pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/75 to-transparent pointer-events-none" />
          </div>
        </section>

        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden bg-white py-14 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">     
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[46px] lg:leading-[1.12]">
                  {hero.headline}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525252]">
                  {hero.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollTo('pricing')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2F2F2F]"
                  >
                    {hero.primaryCta}
                    <ArrowDown className="h-4 w-4" />
                  </button>

                  <a
                    href={demo.loginUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-5 py-3 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    {hero.secondaryCta}
                    <ArrowUpRight className="h-4 w-4 text-[#737373]" />
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#EAEAEA] pt-5 text-xs text-[#525252]">
                  <span className="font-semibold text-[#171717]">{hero.startingPriceNote}</span>
                  <span className="hidden text-[#D4D4D4] sm:inline">•</span>
                  <span>Termasuk domain, hosting &amp; setup awal</span>
                  <span className="hidden text-[#D4D4D4] sm:inline">•</span>
                  <span>Siap dipakai berbagai jenis produk</span>
                </div>
              </div>

              {/* Composed Real Application Preview */}
              <div className="lg:col-span-6">
                <div className="relative">
                  <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-2 shadow-sm">
                    <div className="mb-2 flex items-center justify-between px-2 pt-1">
                      <span className="text-[11px] font-medium text-[#737373]">Katalog Publik</span>
                      <span className="font-mono text-[10px] text-[#A3A3A3]">kolekt.1slabs.my.id</span>
                    </div>
                    <img
                      src="/images/previews/catalog-home.jpg"
                      alt="Preview website katalog produk KOLEKT"
                      className="h-auto w-full rounded-xl border border-[#EAEAEA] object-cover object-top"
                    />
                  </div>

                  {/* Layered Secondary Admin CMS Preview on Desktop */}
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#D4D4D4] bg-white p-1.5 shadow-lg sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:w-[62%]">
                    <div className="mb-1 flex items-center justify-between px-2 pt-0.5">
                      <span className="text-[10px] font-semibold text-[#171717]">Admin CMS &amp; Visual Studio</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </div>
                    <img
                      src="/images/previews/admin-dashboard.jpg"
                      alt="Preview dashboard admin CMS KOLEKT"
                      className="h-auto w-full rounded-lg border border-[#EAEAEA] object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE PRODUCT PREVIEW */}
        <InteractiveProductPreview />

        {/* 3. DEMO ACCESS SECTION */}
        <DemoAccessSection />

        {/* 4. PRODUCT INTRODUCTION & CORE BENEFITS */}
        <section className="border-t border-[#EAEAEA] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                  Tentang KOLEKT
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                  Satu platform untuk seluruh kebutuhan katalog produk.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#525252] sm:text-base">
                  KOLEKT membantu bisnis menampilkan produk secara terstruktur melalui website katalog yang mudah dikelola. Mulai dari menambahkan produk, mengatur kategori, mengganti banner, hingga menyesuaikan tampilan website, semuanya dapat dilakukan melalui dashboard admin tanpa perlu mengubah source code.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {benefits.map((b, idx) => {
                  const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
                  return (
                    <div
                      key={b.title}
                      className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-5"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#171717]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="mt-3.5 text-sm font-semibold text-[#171717]">{b.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                        {b.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMPLETE FEATURE OVERVIEW */}
        <section id="features" className="scroll-mt-20 border-t border-[#EAEAEA] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                Fitur Lengkap
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                Dirancang untuk pemilik bisnis yang ingin cepat tayang dan mudah dikelola.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                Seluruh kemampuan di bawah ini sudah tersedia langsung di dalam KOLEKT CMS.
              </p>
            </div>

            <div className="mt-12 space-y-12">
              {featureGroups.map((group, gIdx) => (
                <div
                  key={group.category}
                  className="grid grid-cols-1 gap-6 border-t border-[#EAEAEA] pt-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">
                      0{gIdx + 1}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#171717]">
                      {group.category}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#525252] sm:text-sm">
                      {group.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-8">
                    {group.items.map((item) => (
                      <div key={item.name} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                        <div>
                          <h4 className="text-sm font-semibold text-[#171717]">{item.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. ADMIN CMS SHOWCASE & THEME BEFORE/AFTER */}
        <AdminShowcaseSection />

        {/* 7. SUPPORTED BUSINESS CATEGORIES */}
        <section className="border-t border-[#EAEAEA] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                Fleksibel Lintas Industri
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                Cocok untuk berbagai jenis bisnis.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                KOLEKT dirancang sebagai katalog universal yang dapat disesuaikan dengan berbagai jenis produk dan kebutuhan usaha.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {industries.map((ind) => (
                <div
                  key={ind.name}
                  className="group overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white transition-colors hover:border-[#D4D4D4]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#EAEAEA] bg-[#F8F8F8]">
                    <img
                      src={ind.imageUrl}
                      alt={ind.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#171717]">{ind.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#737373]">{ind.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-xs text-[#525252]">
              <span className="font-semibold text-[#171717]">Kategori lain yang didukung:</span>
              {additionalIndustries.map((extra) => (
                <span
                  key={extra}
                  className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525252]"
                >
                  {extra}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 8. BUSINESS WORKFLOW */}
        <section className="border-t border-[#EAEAEA] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                Alur Layanan 1sLabs
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                Dari pemesanan hingga website siap digunakan.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                Alur kerja yang ringkas dari pemilihan paket hingga Anda mengelola katalog secara mandiri.
              </p>
            </div>

            {/* Connected Horizontal Flow on Desktop, Connected Vertical Timeline on Mobile */}
            <div className="relative mt-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 right-10 top-6 hidden h-px bg-[#EAEAEA] lg:block"
              />

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-4 lg:gap-4">
                {howItWorks.map((step, idx) => {
                  const Icon = flowIcons[idx % flowIcons.length];
                  const isLast = idx === howItWorks.length - 1;
                  return (
                    <div key={step.step} className="relative flex flex-col">
                      {/* Flow Node Header */}
                      <div className="relative z-10 mb-3 flex items-center justify-between lg:mb-4">
                        <div className="flex items-center gap-2.5 rounded-full border border-[#EAEAEA] bg-white py-1 pl-1.5 pr-3 shadow-2xs">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#171717] font-mono text-[11px] font-semibold text-white">
                            {step.step}
                          </span>
                          <span className="text-[11px] font-semibold text-[#525252]">{step.actor}</span>
                        </div>

                        {!isLast && (
                          <div className="hidden h-6 w-6 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#737373] lg:flex">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>

                      {/* Step Card */}
                      <div className="flex flex-1 flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
                        <div>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#171717]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <h3 className="mt-3.5 text-sm font-semibold text-[#171717]">{step.title}</h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                            {step.description}
                          </p>
                        </div>

                        <div className="mt-4 border-t border-[#EAEAEA] pt-3">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#171717]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB]" />
                            {step.outcome}
                          </span>
                        </div>
                      </div>

                      {!isLast && (
                        <div className="flex justify-center py-1 lg:hidden">
                          <ArrowDown className="h-4 w-4 text-[#A3A3A3]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 9 & 10. PRICING PACKAGES + COMPARISON TABLE */}
        <PricingPackagesSection whatsappNumber={whatsappNumber} />

        {/* 11. FAQ */}
        <FaqSection />

        {/* 12. FINAL CALL TO ACTION */}
        <section className="border-t border-[#EAEAEA] bg-[#171717] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#A3A3A3]">{finalCta.note}</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {finalCta.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  {finalCta.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#A3A3A3]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Setup &amp; maintenance oleh 1sLabs
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5" />
                    Bebas atur produk, kategori &amp; tema
                  </span>
                </div>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href={contactWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#F3F3F3]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {finalCta.primaryCta}
                </a>
                <a
                  href={demo.loginUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#404040] bg-transparent px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white"
                >
                  {finalCta.secondaryCta}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter whatsappNumber={whatsappNumber} />
    </div>
  );
}
