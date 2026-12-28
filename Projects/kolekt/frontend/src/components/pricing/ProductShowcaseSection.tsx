import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Lock,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { KOLEKT_MARKETING_CONFIG } from '../../config/kolektMarketing';

export function InteractiveProductPreview() {
  const tabs = KOLEKT_MARKETING_CONFIG.previewTabs;
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [viewMode, setViewMode] = useState<'desktop' | 'detail' | 'mobile'>('desktop');

  const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];

  const displaySrc =
    activeTab.id === 'public' && viewMode === 'detail' && activeTab.secondaryImageUrl
      ? activeTab.secondaryImageUrl
      : activeTab.id === 'public' && viewMode === 'mobile' && activeTab.mobileImageUrl
        ? activeTab.mobileImageUrl
        : activeTab.imageUrl;

  return (
    <section id="overview" className="scroll-mt-20 border-t border-[#EAEAEA] bg-[#F8F8F8] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
              Pratinjau Produk Asli
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              Lihat langsung tampilan yang akan Anda dapatkan.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
              Tampilan di bawah merupakan tangkapan layar asli dari aplikasi KOLEKT—bukan desain konsep atau mockup fiktif.
            </p>
          </div>

          <a
            href={KOLEKT_MARKETING_CONFIG.demo.catalogPreviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
          >
            Buka Contoh Katalog Live
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Preview Tabs & Device Toggle */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EAEAEA] bg-white p-1.5">
            {tabs.map((tab) => {
              const active = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveId(tab.id);
                    setViewMode('desktop');
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#171717] text-white'
                      : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab.id === 'public' && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white p-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium ${
                  viewMode === 'desktop' ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Beranda
              </button>
              <button
                type="button"
                onClick={() => setViewMode('detail')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium ${
                  viewMode === 'detail' ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                Halaman Produk
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium ${
                  viewMode === 'mobile' ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Tampilan HP
              </button>
            </div>
          )}
        </div>

        {/* Window Frame */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] bg-[#FAFAFA] px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
            </div>
            <span className="font-mono text-[11px] text-[#737373]">
              kolekt.1slabs.my.id{activeTab.id === 'public' ? (viewMode === 'detail' ? '/product/...' : '/') : '/admin'}
            </span>
            <span className="text-[11px] font-medium text-[#737373]">{activeTab.label}</span>
          </div>

          <div className="bg-[#FAFAFA] p-3 sm:p-5">
            {viewMode === 'mobile' && activeTab.id === 'public' ? (
              <div className="mx-auto max-w-[340px] overflow-hidden rounded-2xl border border-[#D4D4D4] bg-white shadow-sm">
                <img
                  src={displaySrc}
                  alt={`Preview mobile ${activeTab.label}`}
                  loading="lazy"
                  className="h-auto w-full object-contain"
                />
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                <img
                  src={displaySrc}
                  alt={`Preview ${activeTab.label}`}
                  loading="lazy"
                  className="h-auto w-full object-cover object-top"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[#EAEAEA] bg-white px-5 py-4 sm:flex-row sm:items-center">
            <p className="max-w-3xl text-xs leading-relaxed text-[#525252] sm:text-sm">
              {activeTab.caption}
            </p>
            {activeTab.secondaryImageUrl && activeTab.id !== 'public' && (
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'detail' ? 'desktop' : 'detail'))}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#171717] hover:underline"
              >
                {viewMode === 'detail' ? `Lihat ${activeTab.label}` : 'Lihat Layar Lanjutan'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function DemoAccessSection() {
  const { demo } = KOLEKT_MARKETING_CONFIG;
  const [copiedField, setCopiedField] = useState<'email' | 'password' | null>(null);

  const copyValue = async (field: 'email' | 'password', val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <section id="demo" className="scroll-mt-20 border-t border-[#EAEAEA] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-[11px] font-medium text-[#525252]">
              <Lock className="h-3 w-3 text-[#2563EB]" />
              Akses Demo Interaktif
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              {demo.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
              {demo.description}
            </p>
            <p className="mt-3 rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#737373]">
              {demo.restrictionNote}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                      Email Demo
                    </p>
                    <p className="truncate font-mono text-sm font-semibold text-[#171717]">
                      {demo.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('email', demo.email)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                      Password Demo
                    </p>
                    <p className="truncate font-mono text-sm font-semibold text-[#171717]">
                      {demo.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('password', demo.password)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                  >
                    {copiedField === 'password' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Password
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={demo.loginUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#171717] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#2F2F2F]"
                >
                  Buka Admin Demo
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={demo.catalogPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 py-2.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                >
                  Lihat Katalog Publik
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AdminShowcaseSection() {
  const tabs = KOLEKT_MARKETING_CONFIG.adminShowcaseTabs;
  const [selectedId, setSelectedId] = useState(tabs[0].id);
  const [themeExample, setThemeExample] = useState<'before' | 'after'>('before');

  const active = tabs.find((t) => t.id === selectedId) || tabs[0];

  return (
    <section className="border-t border-[#EAEAEA] bg-[#F8F8F8] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
            Admin CMS Showcase
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Kelola website sendiri, tanpa perlu coding.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
            Semua pengaturan utama website tersedia melalui dashboard admin yang sederhana dan mudah digunakan.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {tabs.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#171717] bg-white shadow-xs'
                      : 'border-[#EAEAEA] bg-white/70 hover:border-[#D4D4D4] hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#171717]">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#737373]">{item.description}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#171717]">{active.title}</p>
                  <p className="text-[11px] text-[#737373]">Tangkapan layar asli Admin CMS KOLEKT</p>
                </div>
                <a
                  href={KOLEKT_MARKETING_CONFIG.demo.loginUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline"
                >
                  Coba langsung
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="bg-[#FAFAFA] p-3">
                <img
                  src={active.imageUrl}
                  alt={active.title}
                  loading="lazy"
                  className="h-auto w-full rounded-lg border border-[#EAEAEA] object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Before & After Theme Customization Showcase */}
        <div className="mt-12 rounded-2xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2563EB]">
                Contoh Kustomisasi Tema CMS
              </span>
              <h3 className="mt-1 text-lg font-bold text-[#171717]">
                Ubah tema warna & gaya kartu produk langsung dari menu Theme &amp; Appearance
              </h3>
            </div>

            <div className="inline-flex w-fit rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-1">
              <button
                type="button"
                onClick={() => setThemeExample('before')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  themeExample === 'before' ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                Before — Default Clean White
              </button>
              <button
                type="button"
                onClick={() => setThemeExample('after')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  themeExample === 'after' ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                After — Editorial Warm Paper
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] lg:col-span-8">
              <img
                src={
                  themeExample === 'before'
                    ? '/images/previews/catalog-home.jpg'
                    : '/images/previews/theme-after-preview.jpg'
                }
                alt={
                  themeExample === 'before'
                    ? 'Tampilan katalog KOLEKT tema default putih minimalis'
                    : 'Tampilan katalog KOLEKT setelah penyesuaian tema editorial'
                }
                loading="lazy"
                className="h-auto w-full object-cover object-top"
              />
            </div>
            <div className="space-y-3 lg:col-span-4">
              <p className="text-sm font-semibold text-[#171717]">
                {themeExample === 'before'
                  ? 'Before: Tema Default Putih Minimalis'
                  : 'After: Tema Editorial Hangat & Kartu Melengkung'}
              </p>
              <p className="text-xs leading-relaxed text-[#525252]">
                {themeExample === 'before'
                  ? 'Menggunakan preset bawaan KOLEKT Default (#FFFFFF background, border tajam 12px, kontras monokrom yang bersih untuk menonjolkan foto produk).'
                  : 'Dengan memilih preset Editorial atau mengubah token warna latar (#F5F2EB) dan border radius kartu di CMS, seluruh tampilan website langsung berubah tanpa edit kode CSS.'}
              </p>
              <ul className="space-y-1.5 pt-1 text-xs text-[#525252]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#171717]" />
                  Simpan sebagai draft &amp; preview sebelum publish
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#171717]" />
                  Tersedia riwayat revisi untuk restore konfigurasi lama
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
