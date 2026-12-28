import { useState } from 'react';
import { Check, ChevronDown, Info, MessageCircle } from 'lucide-react';
import { KOLEKT_MARKETING_CONFIG } from '../../config/kolektMarketing';
import { buildSalesWhatsAppUrl } from './MarketingShell';

export function PricingPackagesSection({ whatsappNumber }: { whatsappNumber: string }) {
  const { pricingPackages, comparisonRows, serviceTerms } = KOLEKT_MARKETING_CONFIG;

  return (
    <section id="pricing" className="scroll-mt-20 border-t border-[#EAEAEA] bg-[#F8F8F8] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
            Harga &amp; Paket
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Pilih paket KOLEKT yang sesuai.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
            Semua paket sudah termasuk website katalog siap pakai, domain, hosting, dan maintenance.
          </p>
        </div>

        {/* 3 Pricing Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricingPackages.map((pkg) => {
            const waUrl = buildSalesWhatsAppUrl(whatsappNumber, pkg.whatsappMessage);
            const isRec = Boolean(pkg.recommended);

            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl bg-white p-6 sm:p-7 ${
                  isRec
                    ? 'border-2 border-[#171717] shadow-sm'
                    : 'border border-[#EAEAEA]'
                }`}
              >
                <div>
                  <div className="flex min-h-[28px] items-center justify-between gap-2">
                    <h3 className="whitespace-nowrap text-base font-semibold text-[#171717]">{pkg.name}</h3>
                    {pkg.badge && (
                      <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="whitespace-nowrap text-3xl font-bold tracking-tight text-[#171717]">
                      {pkg.priceLabel}
                    </span>
                    <span className="whitespace-nowrap text-sm text-[#737373]">{pkg.periodLabel}</span>
                  </div>

                  <div className="mt-2.5 flex min-h-[26px] items-center">
                    {isRec ? (
                      <span className="inline-flex items-center whitespace-nowrap rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        {pkg.savingsNote}
                      </span>
                    ) : (
                      <span className="whitespace-nowrap text-xs text-[#737373]">
                        {pkg.savingsNote}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 min-h-[42px] text-sm leading-relaxed text-[#525252]">
                    {pkg.shortDescription}
                  </p>

                  <div className="mt-5 space-y-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="shrink-0 text-[#737373]">Maintenance</span>
                      <span className="whitespace-nowrap font-semibold text-[#171717]">{pkg.maintenanceLabel}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="shrink-0 text-[#737373]">Update Fitur</span>
                      <span className="whitespace-nowrap font-semibold text-[#171717]">{pkg.featureUpdatesLabel}</span>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-[#EAEAEA] pt-5">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5 text-xs leading-snug text-[#525252]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#171717]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold transition-colors ${
                    isRec
                      ? 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                      : 'border border-[#D4D4D4] bg-white text-[#171717] hover:border-[#171717] hover:bg-[#FAFAFA]'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  {pkg.ctaLabel}
                </a>
              </div>
            );
          })}
        </div>

        {/* Service & Domain/Hosting Terms Disclosure */}
        <div className="mt-8 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-[#525252] md:grid-cols-3">
              <div>
                <p className="font-semibold text-[#171717]">Tentang Maintenance</p>
                <p className="mt-1">{serviceTerms.maintenanceDefinition}</p>
              </div>
              <div>
                <p className="font-semibold text-[#171717]">Tentang Update Fitur Baru</p>
                <p className="mt-1">{serviceTerms.featureUpdateDefinition}</p>
              </div>
              <div>
                <p className="font-semibold text-[#171717]">Ketentuan Domain &amp; Hosting (*)</p>
                <p className="mt-1">{serviceTerms.domainHostingNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Package Comparison Matrix */}
        <div className="mt-14 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
          <div className="border-b border-[#EAEAEA] px-6 py-5">
            <h3 className="text-lg font-bold tracking-tight text-[#171717]">
              Perbandingan Lengkap Paket KOLEKT
            </h3>
            <p className="mt-1 text-xs text-[#737373]">
              Seluruh fitur inti katalog dan dashboard CMS tersedia sama di setiap paket.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FAFAFA] text-xs font-semibold text-[#171717]">
                  <th className="px-6 py-3.5">Fitur</th>
                  <th className="px-4 py-3.5">Paket Bulanan</th>
                  <th className="px-4 py-3.5 text-[#2563EB]">Paket Tahunan</th>
                  <th className="px-4 py-3.5">Paket Lifetime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#FAFAFA]">
                    <td className="px-6 py-3 font-medium text-[#171717]">{row.feature}</td>
                    <td className="px-4 py-3 text-[#525252]">{row.monthly}</td>
                    <td className="px-4 py-3 font-medium text-[#171717]">{row.annual}</td>
                    <td className="px-4 py-3 text-[#525252]">{row.lifetime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { faqs } = KOLEKT_MARKETING_CONFIG;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 border-t border-[#EAEAEA] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
            FAQ
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Pertanyaan yang sering diajukan
          </h2>
          <p className="mt-3 text-sm text-[#525252]">
            Informasi penting mengenai fitur, demo, setup website, dan ketentuan paket KOLEKT.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#EAEAEA] rounded-2xl border border-[#EAEAEA] bg-white">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAFAFA] sm:px-6"
                >
                  <span className="text-sm font-semibold text-[#171717]">{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#737373] transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#171717]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-[#525252] sm:px-6">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
