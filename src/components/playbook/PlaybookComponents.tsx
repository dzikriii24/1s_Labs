import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Check,
  ExternalLink,
  Maximize2,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Target,
  Search,
  MessageSquare,
  ShieldAlert,
  TrendingUp,
  FileText,
  Layers,
  Globe,
  Phone,
  Mail,
  ArrowRight,
  BookOpen,
  Compass
} from 'lucide-react';
import { ServicePlaybookItem } from '../../data/playbookServicesData';
import { QUICK_REFERENCE_CHEATSHEET, ELEVATOR_PITCHES } from '../../data/playbookGuidesData';
import notify from '../../lib/notify';

// ============================================================================
// 1. COPY TO CLIPBOARD BUTTON
// ============================================================================

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
  size?: 'xs' | 'sm';
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  text,
  label = 'Salin',
  className = '',
  size = 'xs'
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    notify.success('Teks berhasil disalin ke clipboard!');
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-all cursor-pointer select-none shrink-0 ${
        size === 'xs' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
      } ${
        copied
          ? 'bg-emerald-600 text-white shadow-xs'
          : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-neutral-700 dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700'
      } ${className}`}
      title="Salin ke clipboard"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Tersalin</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

// ============================================================================
// 2. BROWSER MOCKUP COMPONENT WITH SCREENSHOT ZOOM
// ============================================================================

interface BrowserMockupProps {
  src: string;
  urlLabel: string;
  actualUrl: string;
  caption?: string;
  onZoom?: (src: string, caption: string) => void;
  compact?: boolean;
}

export const BrowserMockup: React.FC<BrowserMockupProps> = ({
  src,
  urlLabel,
  actualUrl,
  caption,
  onZoom,
  compact = false
}) => {
  const isExternal = actualUrl.startsWith('http');

  return (
    <div className="rounded-2xl overflow-hidden border border-neutral-200/90 dark:border-neutral-800 bg-neutral-100 dark:bg-gray-950 shadow-sm group">
      {/* Browser Top Chrome Bar */}
      <div className="px-3 py-2 bg-neutral-200/70 dark:bg-gray-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 inline-block" />
        </div>

        <div className="flex-1 max-w-md mx-auto px-2.5 py-1 rounded-lg bg-white/90 dark:bg-gray-800/90 border border-neutral-200/80 dark:border-neutral-700/80 text-[10px] font-mono text-neutral-600 dark:text-neutral-300 truncate flex items-center justify-between gap-1.5">
          <span className="truncate">{urlLabel}</span>
          {isExternal ? (
            <a
              href={actualUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-blue-600 dark:text-blue-400 hover:underline shrink-0 inline-flex items-center gap-0.5 font-sans font-semibold"
              title="Buka halaman aktual"
            >
              <span>Buka</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          ) : (
            <Link
              to={actualUrl}
              onClick={(e) => e.stopPropagation()}
              className="text-blue-600 dark:text-blue-400 hover:underline shrink-0 inline-flex items-center gap-0.5 font-sans font-semibold"
              title="Buka halaman aktual"
            >
              <span>Buka</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </Link>
          )}
        </div>

        {onZoom && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onZoom(src, caption || urlLabel);
            }}
            className="p-1 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
            title="Perbesar Screenshot"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Screenshot Body */}
      <div
        onClick={() => onZoom && onZoom(src, caption || urlLabel)}
        className={`relative w-full overflow-hidden bg-white dark:bg-gray-900 ${
          compact ? 'h-44 sm:h-48' : 'h-56 sm:h-72 md:h-80'
        } ${onZoom ? 'cursor-zoom-in' : ''}`}
      >
        <img
          src={src}
          alt={caption || urlLabel}
          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-white text-[10px] font-medium flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Screenshot Aktual 1sLabs</span>
        </div>
      </div>

      {caption && !compact && (
        <div className="px-3.5 py-2 bg-white dark:bg-gray-900 border-t border-neutral-200/70 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400">
          {caption}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. SCREENSHOT LIGHTBOX MODAL
// ============================================================================

interface LightboxModalProps {
  src: string | null;
  caption: string;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ src, caption, onClose }) => {
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl w-full bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-neutral-100 dark:bg-gray-800 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 truncate">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="truncate">{caption}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white dark:bg-gray-700 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto bg-neutral-950 flex items-center justify-center">
          <img src={src} alt={caption} className="w-full h-auto object-contain" />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. SERVICE 9-PART MARKETING PLAYBOOK MODAL
// ============================================================================

interface ServiceDetailModalProps {
  service: ServicePlaybookItem | null;
  onClose: () => void;
  onZoomImage: (src: string, caption: string) => void;
}

type ServiceDetailTab =
  | 'overview'
  | 'icp'
  | 'pain-points'
  | 'angle'
  | 'lead-gen'
  | 'outreach'
  | 'objections'
  | 'conversion'
  | 'materials';

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  onClose,
  onZoomImage
}) => {
  const [activeTab, setActiveTab] = useState<ServiceDetailTab>('overview');

  if (!service) return null;

  const tabs: { id: ServiceDetailTab; num: string; label: string; icon: React.ElementType }[] = [
    { id: 'overview', num: '01', label: 'Service Overview', icon: Layers },
    { id: 'icp', num: '02', label: 'Ideal Customer (ICP)', icon: Target },
    { id: 'pain-points', num: '03', label: 'Customer Pain Points', icon: AlertTriangle },
    { id: 'angle', num: '04', label: 'Marketing Angle', icon: Sparkles },
    { id: 'lead-gen', num: '05', label: 'Lead Generation', icon: Search },
    { id: 'outreach', num: '06', label: 'Outreach Strategy', icon: MessageSquare },
    { id: 'objections', num: '07', label: 'Objection Handling', icon: ShieldAlert },
    { id: 'conversion', num: '08', label: 'Conversion Strategy', icon: TrendingUp },
    { id: 'materials', num: '09', label: 'Marketing Materials', icon: FileText }
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 lg:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="p-4 sm:p-6 bg-neutral-50 dark:bg-gray-900/90 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                {service.category}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  service.statusBadgeColor === 'emerald'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                    : service.statusBadgeColor === 'blue'
                    ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                }`}
              >
                {service.status}
              </span>
              <span className="text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300 bg-white dark:bg-gray-800 px-2.5 py-0.5 rounded-full border border-neutral-200 dark:border-neutral-700">
                {service.indicativePrice}
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              {service.name}
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
              {service.shortDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer shrink-0"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 9-Tab Horizontal Scrollable Navigation */}
        <div className="px-4 py-2.5 bg-white dark:bg-gray-900 border-b border-neutral-200 dark:border-neutral-800 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                      : 'bg-neutral-100/80 dark:bg-gray-800/70 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{tab.num}.</span>
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto flex-1 space-y-6">
          {/* 1. SERVICE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Penjelasan Layanan
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      {service.overview.explanation}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Fungsi & Tujuan Utama
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      {service.overview.purpose}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Catatan Verifikasi Sistem & Harga:</span>
                    </div>
                    <p className="leading-relaxed">{service.overview.verificationNote}</p>
                    <p className="leading-relaxed font-medium pt-1">
                      Panduan Harga: {service.indicativePrice} — {service.priceNote}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <BrowserMockup
                    src={service.screenshotUrl}
                    urlLabel={service.urlLabel}
                    actualUrl={service.actualUrl}
                    caption={service.screenshotCaption}
                    onZoom={onZoomImage}
                  />

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={service.actualUrl}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <span>Buka Halaman Layanan Aktual</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Fitur yang Tersedia di 1sLabs
                  </h4>
                  <ul className="space-y-2">
                    {service.overview.availableFeatures.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Manfaat Utama untuk Pelanggan
                  </h4>
                  <ul className="space-y-2">
                    {service.overview.customerBenefits.map((ben, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                        <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>

                  {service.portfolioProof.length > 0 && (
                    <div className="pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                        Bukti Portofolio / Produk Terverifikasi:
                      </div>
                      {service.portfolioProof.map((pf, idx) => (
                        <div key={idx} className="text-xs bg-neutral-50 dark:bg-gray-800 p-2.5 rounded-xl flex items-start justify-between gap-2">
                          <div>
                            <span className="font-bold text-neutral-900 dark:text-white">{pf.name}: </span>
                            <span className="text-neutral-600 dark:text-neutral-400">{pf.desc}</span>
                          </div>
                          {pf.url && (
                            <a
                              href={pf.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-blue-400 hover:underline shrink-0 text-[11px] font-semibold inline-flex items-center gap-0.5"
                            >
                              <span>Lihat</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. IDEAL CUSTOMER PROFILE (ICP) */}
          {activeTab === 'icp' && (
            <div className="space-y-5">
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/60">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
                  Skala Bisnis Ideal
                </div>
                <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white">
                  {service.icp.businessScale}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Jenis Bisnis Target
                  </h4>
                  <ul className="space-y-1.5">
                    {service.icp.businessTypes.map((bt, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                        <span>{bt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Sektor Industri Utama
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {service.icp.industries.map((ind, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-xl bg-white dark:bg-gray-800 border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Karakteristik Pelanggan
                  </h4>
                  <ul className="space-y-2">
                    {service.icp.customerCharacteristics.map((ch, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{ch}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Kondisi Pemicu (Trigger Conditions)
                  </h4>
                  <ul className="space-y-2">
                    {service.icp.triggerConditions.map((tc, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{tc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 3. CUSTOMER PAIN POINTS */}
          {activeTab === 'pain-points' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                Pahami masalah-masalah berikut. Ketika Anda menemukan salah satu gejala ini pada bisnis calon pelanggan, gunakan sebagai topik pembuka percakapan:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {service.painPoints.map((pp, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        0{idx + 1}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                        {pp.title}
                      </h4>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed pl-9">
                      {pp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. MARKETING ANGLE */}
          {activeTab === 'angle' && (
            <div className="space-y-5">
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white space-y-2 shadow-md">
                <div className="text-[11px] font-mono uppercase tracking-wider text-blue-200 font-bold">
                  Primary Marketing Angle / Hook Utama
                </div>
                <p className="text-sm sm:text-lg font-bold leading-snug">
                  "{service.marketingAngle.primaryHook}"
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                  Strategi Pembingkaian Pesan (Narrative Strategy)
                </h4>
                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {service.marketingAngle.narrativeStrategy}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-300">
                    Value Utama yang Wajib Ditonjolkan
                  </h4>
                  <ul className="space-y-2">
                    {service.marketingAngle.valueToHighlight.map((v, i) => (
                      <li key={i} className="text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-300">
                    Batasan & Klaim yang Dilarang (Guardrails)
                  </h4>
                  <ul className="space-y-2">
                    {service.marketingAngle.claimsToAvoid.map((c, i) => (
                      <li key={i} className="text-xs text-rose-950 dark:text-rose-200 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 5. LEAD GENERATION STRATEGY */}
          {activeTab === 'lead-gen' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Cara Mencari Calon Pelanggan
                  </h4>
                  <ul className="space-y-2">
                    {service.leadGen.howToFind.map((h, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <span className="font-mono font-bold text-blue-600">{i + 1}.</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-2">
                      Platform Pencarian Utama
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {service.leadGen.platforms.map((p, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-1.5">
                      Kriteria Prospek Potensial
                    </h4>
                    <ul className="space-y-1.5">
                      {service.leadGen.prospectCriteria.map((pc, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{pc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Copyable Search Keywords */}
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Keyword Pencarian Siap Pakai (Klik untuk Menyalin)
                  </h4>
                  <CopyButton text={service.leadGen.searchKeywords.join('\n')} label="Salin Semua Keyword" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {service.leadGen.searchKeywords.map((kw, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-neutral-50 dark:bg-gray-800 border border-neutral-200/80 dark:border-neutral-700 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-mono text-neutral-800 dark:text-neutral-200 truncate">
                        {kw}
                      </span>
                      <CopyButton text={kw} label="Copy" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                  Langkah Validasi Prospek Sebelum Menghubungi
                </h4>
                <ul className="space-y-1.5">
                  {service.leadGen.validationSteps.map((vs, i) => (
                    <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                      <span className="font-mono font-bold text-indigo-600">0{i + 1}.</span>
                      <span>{vs}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 6. OUTREACH STRATEGY */}
          {activeTab === 'outreach' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    1. Strategi Pendekatan Pertama
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {service.outreach.firstApproachStrategy}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    2. Cara Membuka Percakapan
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {service.outreach.conversationOpener}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                  3. Pertanyaan Menggali Kebutuhan (Discovery Questions)
                </h4>
                <div className="space-y-2">
                  {service.outreach.discoveryQuestions.map((dq, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 border border-neutral-200/70 dark:border-neutral-700 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs text-neutral-800 dark:text-neutral-200 font-medium">
                        "{dq}"
                      </span>
                      <CopyButton text={dq} label="Salin" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    4. Cara Memperkenalkan Solusi 1sLabs
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {service.outreach.solutionIntroduction}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    5. Strategi Follow-up
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {service.outreach.followUpStrategy}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 7. OBJECTION HANDLING */}
          {activeTab === 'objections' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                Gunakan panduan respons berikut ketika calon pelanggan menyampaikan keraguan atau keberatan:
              </p>
              <div className="space-y-3.5">
                {service.objections.map((obj, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                        Keberatan #{idx + 1}: {obj.objection}
                      </div>
                      <CopyButton text={obj.response} label="Salin Jawaban" />
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-gray-900 border border-neutral-200/80 dark:border-neutral-700 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                      {obj.response}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 italic">
                      Alasan Strategis: {obj.rationale}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. CONVERSION STRATEGY */}
          {activeTab === 'conversion' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Cara Mengarahkan Prospek Menuju Konsultasi
                </div>
                <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                  {service.conversion.howToDirectToConsultation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Informasi yang Wajib Dikumpulkan
                  </h4>
                  <ul className="space-y-2">
                    {service.conversion.requiredQualificationInfo.map((info, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{info}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                    Tahapan Sampai Menjadi Pelanggan
                  </h4>
                  <ol className="space-y-2">
                    {service.conversion.closingStages.map((st, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800/40 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                  Prosedur Handover Prospek ke Tim Teknis / Owner
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {service.conversion.handoverProcedure}
                </p>
              </div>
            </div>
          )}

          {/* 9. MARKETING MATERIALS (5 COPYABLE TEMPLATES) */}
          {activeTab === 'materials' && (
            <div className="space-y-5">
              {[
                {
                  title: '1. Template Pesan WhatsApp',
                  badge: 'WhatsApp Outreach',
                  content: service.materials.whatsappTemplate
                },
                {
                  title: `2. Template Email Penawaran (Subjek: ${service.materials.emailSubject})`,
                  badge: 'B2B Email',
                  content: `Subjek: ${service.materials.emailSubject}\n\n${service.materials.emailTemplate}`
                },
                {
                  title: '3. Template DM Instagram',
                  badge: 'Instagram DM',
                  content: service.materials.instagramDmTemplate
                },
                {
                  title: '4. Template Caption Media Sosial',
                  badge: 'Social Media Post',
                  content: service.materials.socialCaptionTemplate
                },
                {
                  title: '5. Ringkasan Penawaran Profesional',
                  badge: 'Proposal Summary',
                  content: service.materials.proposalSummaryTemplate
                }
              ].map((mat, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                        {mat.title}
                      </h4>
                      <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold">
                        {mat.badge}
                      </span>
                    </div>
                    <CopyButton text={mat.content} label="Salin Template" size="sm" />
                  </div>
                  <pre className="p-4 rounded-xl bg-white dark:bg-gray-900 border border-neutral-200/80 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans leading-relaxed overflow-x-auto">
                    {mat.content}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-neutral-50 dark:bg-gray-900 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-neutral-500">
            Gunakan tombol tab di atas (01 – 09) untuk menelusuri seluruh panduan layanan ini.
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={service.actualUrl}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Kunjungi {service.urlLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-neutral-800 dark:text-neutral-200 text-xs font-bold cursor-pointer"
            >
              Tutup Panel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. FLOATING QUICK REFERENCE DRAWER
// ============================================================================

interface QuickReferenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickReferenceDrawer: React.FC<QuickReferenceDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 h-full overflow-y-auto p-5 sm:p-6 shadow-2xl border-l border-neutral-200 dark:border-neutral-800 space-y-6 z-10">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
              Cheat Sheet Tim Marketing
            </span>
            <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
              Quick Reference 1sLabs
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-100 dark:bg-gray-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Cara Memperkenalkan 1sLabs */}
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              Cara Memperkenalkan 1sLabs
            </h4>
            <CopyButton text={QUICK_REFERENCE_CHEATSHEET.howToIntroduce} label="Salin Pitch" />
          </div>
          <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {QUICK_REFERENCE_CHEATSHEET.howToIntroduce}
          </p>
        </div>

        {/* 2. Daftar URL Halaman Resmi */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            URL Halaman Resmi 1sLabs (Siap Salin)
          </h4>
          <div className="space-y-1.5">
            {QUICK_REFERENCE_CHEATSHEET.coreUrls.map((u, i) => (
              <div
                key={i}
                className="p-2.5 rounded-xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-neutral-900 dark:text-white">{u.label}</div>
                  <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate">{u.url}</div>
                </div>
                <CopyButton text={u.url} label="Salin URL" />
              </div>
            ))}
          </div>
        </div>

        {/* 3. Live Demo Links */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Live Prototype & Demo Produk Nyata
          </h4>
          <div className="space-y-1.5">
            {QUICK_REFERENCE_CHEATSHEET.liveDemos.map((d, i) => (
              <div
                key={i}
                className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-neutral-900 dark:text-white">{d.label}</div>
                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 truncate">{d.url}</div>
                </div>
                <CopyButton text={d.url} label="Salin" />
              </div>
            ))}
          </div>
        </div>

        {/* 4. Kontak Internal Resmi */}
        <div className="p-4 rounded-2xl bg-neutral-900 text-white space-y-2 text-xs">
          <div className="font-bold text-blue-400 uppercase tracking-wider text-[11px]">
            Kontak Resmi & Koordinasi Internal
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>WhatsApp Hotline: {QUICK_REFERENCE_CHEATSHEET.officialContacts.whatsappNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-blue-400" />
            <span>Email Resmi: {QUICK_REFERENCE_CHEATSHEET.officialContacts.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-purple-400" />
            <span>Instagram: {QUICK_REFERENCE_CHEATSHEET.officialContacts.instagram}</span>
          </div>
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Operasional: {QUICK_REFERENCE_CHEATSHEET.officialContacts.operatingHours}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

