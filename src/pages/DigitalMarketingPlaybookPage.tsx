import React, { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  Layers,
  Target,
  Search,
  MessageSquare,
  GitMerge,
  Megaphone,
  Calendar,
  BarChart3,
  ShieldCheck,
  CheckSquare,
  Zap,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Users,
  Globe,
  Server,
  Code2,
  Wrench,
  Cpu,
  ArrowRight,
  SlidersHorizontal,
  RotateCcw,
  Phone,
  Mail,
  Laptop,
  Award,
  Clock,
  FileText,
  Compass,
  Filter
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import {
  PLAYBOOK_SERVICES,
  AUDIT_INVENTORY_TABLE,
  ServicePlaybookItem
} from '../data/playbookServicesData';
import {
  ABOUT_1SLABS_DATA,
  ELEVATOR_PITCHES,
  TARGET_SEGMENTS_DATA,
  SEGMENT_SERVICE_MATRIX,
  PROSPECTING_PLATFORMS_DATA,
  LEAD_QUALIFICATION_CHECKLIST_INDICATORS,
  LEAD_QUALIFICATION_TIERS,
  OUTREACH_CHANNELS_DATA,
  SERVICE_WHATSAPP_VARIATIONS,
  SALES_FUNNEL_STAGES,
  ROLE_RESPONSIBILITY_MATRIX,
  MARKETING_CHANNELS_GUIDE,
  CONTENT_CATEGORIES_DATA,
  SCOPE_OF_WORK_LIST,
  FLEXIBLE_DAILY_WORKFLOW,
  EXPECTED_DELIVERABLES,
  KPI_METRICS_DATA,
  INTERNAL_MARKETING_SYSTEM_MODULES,
  FACILITIES_AND_GUIDELINES,
  INTERACTIVE_CHECKLISTS_DATA,
  QUICK_REFERENCE_CHEATSHEET
} from '../data/playbookGuidesData';
import {
  CopyButton,
  BrowserMockup,
  LightboxModal,
  ServiceDetailModal,
  QuickReferenceDrawer
} from '../components/playbook/PlaybookComponents';
import { useAuth } from '../contexts/AuthContext';
import notify from '../lib/notify';

interface NavSectionItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  badge?: string;
}

const PLAYBOOK_SECTIONS: NavSectionItem[] = [
  { id: 'overview', label: 'A. Overview & Dashboard', shortLabel: 'Overview', icon: BookOpen },
  { id: 'about-1slabs', label: 'B. About 1sLabs & Positioning', shortLabel: 'About 1sLabs', icon: Building2 },
  { id: 'services-catalog', label: 'C. Products & Services Catalog', shortLabel: 'Services Catalog', icon: Layers, badge: `${PLAYBOOK_SERVICES.length} Inti` },
  { id: 'target-market', label: 'D. Target Market & Segmentation', shortLabel: 'Target Market', icon: Target },
  { id: 'lead-generation', label: 'E. Lead Generation & Prospecting', shortLabel: 'Lead Generation', icon: Search, badge: '11 Sumber' },
  { id: 'outreach-playbook', label: 'F. Outreach & Communication', shortLabel: 'Outreach Guide', icon: MessageSquare, badge: 'Copyable' },
  { id: 'sales-funnel', label: 'G. Sales Funnel & Conversion', shortLabel: 'Sales Funnel', icon: GitMerge, badge: '14 Tahap' },
  { id: 'marketing-channels', label: 'H. Channels & Content Strategy', shortLabel: 'Marketing Channels', icon: Megaphone },
  { id: 'workflow-scope', label: 'I. Daily Workflow & Scope of Work', shortLabel: 'Scope of Work', icon: Calendar },
  { id: 'kpi-dashboard', label: 'J. Marketing Dashboard & KPI', shortLabel: 'KPI & Reporting', icon: BarChart3 },
  { id: 'facilities-guidelines', label: 'K. Facilities & Working Guidelines', shortLabel: 'Working Guidelines', icon: ShieldCheck },
  { id: 'checklists-quickref', label: 'L. Checklists & Quick Reference', shortLabel: 'Checklists & Cheat Sheet', icon: CheckSquare }
];

export const DigitalMarketingPlaybookPage: React.FC = () => {
  const { user, canAccessAdmin } = useAuth();

  // Sidebar & Navigation state
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isQuickRefOpen, setIsQuickRefOpen] = useState<boolean>(false);

  // Global Documentation Search state
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Service Catalog Explorer state
  const [serviceViewMode, setServiceViewMode] = useState<'cards' | 'audit-table'>('cards');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('Semua');
  const [serviceSearchQuery, setServiceSearchQuery] = useState<string>('');
  const [selectedServiceModal, setSelectedServiceModal] = useState<ServicePlaybookItem | null>(null);

  // Lightbox Zoom state
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [lightboxCaption, setLightboxCaption] = useState<string>('');

  // Target Segment active tab
  const [activeSegmentId, setActiveSegmentId] = useState<string>(TARGET_SEGMENTS_DATA[0].id);

  // Prospecting Platform filter & active platform
  const [prospectCategoryFilter, setProspectCategoryFilter] = useState<string>('Semua');

  // Outreach Channel active tab
  const [activeOutreachChannelId, setActiveOutreachChannelId] = useState<string>(OUTREACH_CHANNELS_DATA[0].id);

  // Interactive Sales Funnel state
  const [selectedFunnelStageNum, setSelectedFunnelStageNum] = useState<number>(1);
  const [funnelRoleFilter, setFunnelRoleFilter] = useState<string>('Semua');

  // Owner-Configurable Targets (persisted in localStorage, not hardcoded as mandatory quotas)
  const [targetConfig, setTargetConfig] = useState<{
    dailyResearch: string;
    dailyOutreach: string;
    dailyFollowUp: string;
    weeklyMeetings: string;
    configNote: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('1slabs_playbook_target_config_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      dailyResearch: 'Disesuaikan kesepakatan (cth. 15–25 bisnis/hari)',
      dailyOutreach: 'Disesuaikan kesepakatan (cth. 10–20 prospek personal/hari)',
      dailyFollowUp: 'Disesuaikan kesepakatan (seluruh prospek H+3 & H+7)',
      weeklyMeetings: 'Disesuaikan kesepakatan bersama Owner',
      configNote: 'Target fleksibel — disesuaikan dengan jam kerja dan kesepakatan bersama Owner 1sLabs.'
    };
  });
  const [isEditingTargets, setIsEditingTargets] = useState(false);

  // Owner-Configurable Compensation Note (persisted in localStorage, defaults to transparent confirmation status)
  const [compConfig, setCompConfig] = useState<{
    schemeStatus: string;
    commissionStructure: string;
    bonusTerms: string;
    paymentSchedule: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('1slabs_playbook_comp_config_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      schemeStatus: 'Perlu Konfirmasi Owner / Sesuai Kontrak Kerja Internal 1sLabs',
      commissionStructure: 'Perlu Konfirmasi Owner (Ditetapkan berdasarkan jenis proyek & nilai deal yang berhasil ditutup)',
      bonusTerms: 'Perlu Konfirmasi Owner (Insentif pencapaian KPI yang disepakati bersama)',
      paymentSchedule: 'Sesuai kesepakatan pencairan internal manajemen 1sLabs setelah pembayaran klien terverifikasi'
    };
  });
  const [isEditingComp, setIsEditingComp] = useState(false);

  // Interactive KPI Mini Simulator
  const [simOutreach, setSimOutreach] = useState<number>(50);
  const [simReplies, setSimReplies] = useState<number>(12);
  const [simMeetings, setSimMeetings] = useState<number>(5);
  const [simDeals, setSimDeals] = useState<number>(2);

  // Interactive Checklists state (persisted in localStorage)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('1slabs_playbook_checklists_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  const toggleChecklistItem = (key: string) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('1slabs_playbook_checklists_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const resetChecklistGroup = (groupId: string, itemIds: string[]) => {
    setCheckedItems((prev) => {
      const next = { ...prev };
      itemIds.forEach((id) => {
        delete next[`${groupId}_${id}`];
      });
      try {
        localStorage.setItem('1slabs_playbook_checklists_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
    notify.info('Progress checklist berhasil direset.');
  };

  const handleSaveTargetConfig = () => {
    try {
      localStorage.setItem('1slabs_playbook_target_config_v1', JSON.stringify(targetConfig));
    } catch {}
    setIsEditingTargets(false);
    notify.success('Konfigurasi target kerja berhasil disimpan.');
  };

  const handleSaveCompConfig = () => {
    try {
      localStorage.setItem('1slabs_playbook_comp_config_v1', JSON.stringify(compConfig));
    } catch {}
    setIsEditingComp(false);
    notify.success('Konfigurasi skema kompensasi berhasil diperbarui.');
  };

  // Scroll to section helper
  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setIsMobileDrawerOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (let i = PLAYBOOK_SECTIONS.length - 1; i >= 0; i--) {
        const sec = PLAYBOOK_SECTIONS[i];
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sec.id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Computed real documentation stats (No dummy numbers!)
  const realStats = useMemo(() => {
    const verifiedServicesCount = AUDIT_INVENTORY_TABLE.length; // 12 audited services
    const corePlaybooksCount = PLAYBOOK_SERVICES.length; // 8 deep-dive playbooks
    const serviceCategoriesCount = new Set(PLAYBOOK_SERVICES.map((s) => s.category)).size; // 4 categories
    const totalTemplatesCount =
      PLAYBOOK_SERVICES.length * 5 + // 5 templates per service
      OUTREACH_CHANNELS_DATA.length * 5 + // 5 templates per outreach channel
      ELEVATOR_PITCHES.length + // 4 elevator pitches
      SERVICE_WHATSAPP_VARIATIONS.length; // 6 service WA variations
    const totalChannelsCount = OUTREACH_CHANNELS_DATA.length; // 6 communication channels
    const totalProspectingSources = PROSPECTING_PLATFORMS_DATA.length; // 11 prospecting sources
    const totalFunnelStages = SALES_FUNNEL_STAGES.length; // 14 sales funnel stages

    return {
      verifiedServicesCount,
      corePlaybooksCount,
      serviceCategoriesCount,
      totalTemplatesCount,
      totalChannelsCount,
      totalProspectingSources,
      totalFunnelStages
    };
  }, []);

  // Filtered Services in Service Explorer
  const filteredServices = useMemo(() => {
    return PLAYBOOK_SERVICES.filter((srv) => {
      const matchesCat =
        selectedServiceCategory === 'Semua' || srv.category === selectedServiceCategory;
      const q = serviceSearchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.shortDesc.toLowerCase().includes(q) ||
        srv.targetCustomerSummary.toLowerCase().includes(q) ||
        srv.indicativePrice.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedServiceCategory, serviceSearchQuery]);

  // Filtered Prospecting Platforms
  const filteredProspectingPlatforms = useMemo(() => {
    if (prospectCategoryFilter === 'Semua') return PROSPECTING_PLATFORMS_DATA;
    return PROSPECTING_PLATFORMS_DATA.filter((p) => p.category === prospectCategoryFilter);
  }, [prospectCategoryFilter]);

  // Global Instant Search Results across the entire Playbook
  const globalSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q || q.length < 2) return [];

    const results: {
      title: string;
      category: string;
      snippet: string;
      sectionId: string;
      action?: () => void;
    }[] = [];

    // 1. Search Services
    PLAYBOOK_SERVICES.forEach((srv) => {
      if (
        srv.name.toLowerCase().includes(q) ||
        srv.shortDesc.toLowerCase().includes(q) ||
        srv.targetCustomerSummary.toLowerCase().includes(q) ||
        srv.marketingAngle.primaryHook.toLowerCase().includes(q) ||
        srv.materials.whatsappTemplate.toLowerCase().includes(q)
      ) {
        results.push({
          title: srv.name,
          category: 'Katalog Layanan & Strategi',
          snippet: `${srv.indicativePrice} — ${srv.shortDesc}`,
          sectionId: 'services-catalog',
          action: () => setSelectedServiceModal(srv)
        });
      }
    });

    // 2. Search Target Segments
    TARGET_SEGMENTS_DATA.forEach((seg) => {
      if (
        seg.name.toLowerCase().includes(q) ||
        seg.marketingAngle.toLowerCase().includes(q) ||
        seg.techNeeds.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          title: seg.name,
          category: 'Segmen Target Pasar',
          snippet: seg.marketingAngle,
          sectionId: 'target-market',
          action: () => setActiveSegmentId(seg.id)
        });
      }
    });

    // 3. Search Prospecting Guides
    PROSPECTING_PLATFORMS_DATA.forEach((pl) => {
      if (
        pl.platformName.toLowerCase().includes(q) ||
        pl.purpose.toLowerCase().includes(q) ||
        pl.sampleQueries.some((sq) => sq.toLowerCase().includes(q))
      ) {
        results.push({
          title: pl.platformName,
          category: 'Tutorial Prospecting',
          snippet: pl.purpose,
          sectionId: 'lead-generation'
        });
      }
    });

    // 4. Search Outreach Channels
    OUTREACH_CHANNELS_DATA.forEach((ch) => {
      if (
        ch.channelName.toLowerCase().includes(q) ||
        ch.bestFor.toLowerCase().includes(q) ||
        ch.templates.firstMessage.toLowerCase().includes(q)
      ) {
        results.push({
          title: ch.channelName,
          category: 'Playbook Outreach & Template',
          snippet: ch.bestFor,
          sectionId: 'outreach-playbook',
          action: () => setActiveOutreachChannelId(ch.id)
        });
      }
    });

    // 5. Search Funnel Stages
    SALES_FUNNEL_STAGES.forEach((st) => {
      if (
        st.title.toLowerCase().includes(q) ||
        st.goal.toLowerCase().includes(q) ||
        st.responsibleRole.toLowerCase().includes(q)
      ) {
        results.push({
          title: `Tahap ${st.stageNumber}: ${st.title}`,
          category: 'Sales Funnel',
          snippet: st.goal,
          sectionId: 'sales-funnel',
          action: () => setSelectedFunnelStageNum(st.stageNumber)
        });
      }
    });

    // 6. Search KPIs
    KPI_METRICS_DATA.forEach((kpi) => {
      if (kpi.kpiName.toLowerCase().includes(q) || kpi.explanation.toLowerCase().includes(q)) {
        results.push({
          title: `KPI: ${kpi.kpiName}`,
          category: 'KPI & Reporting',
          snippet: kpi.explanation,
          sectionId: 'kpi-dashboard'
        });
      }
    });

    return results.slice(0, 12);
  }, [globalSearch]);

  const currentSegment = useMemo(
    () => TARGET_SEGMENTS_DATA.find((s) => s.id === activeSegmentId) || TARGET_SEGMENTS_DATA[0],
    [activeSegmentId]
  );

  const currentOutreachChannel = useMemo(
    () =>
      OUTREACH_CHANNELS_DATA.find((c) => c.id === activeOutreachChannelId) ||
      OUTREACH_CHANNELS_DATA[0],
    [activeOutreachChannelId]
  );

  const selectedFunnelStage = useMemo(
    () =>
      SALES_FUNNEL_STAGES.find((s) => s.stageNumber === selectedFunnelStageNum) ||
      SALES_FUNNEL_STAGES[0],
    [selectedFunnelStageNum]
  );

  const handleOpenZoom = (src: string, caption: string) => {
    setLightboxSrc(src);
    setLightboxCaption(caption);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-[#0B0F19] text-neutral-900 dark:text-neutral-100 font-sans selection:bg-blue-600 selection:text-white transition-colors duration-300 relative overflow-x-hidden">
      <Helmet>
        <title>Digital Marketing Playbook & Sales Enablement | 1sLabs</title>
        <meta
          name="description"
          content="Pusat dokumentasi internal, katalog produk & layanan terverifikasi, panduan prospecting, template outreach, sales funnel, dan KPI untuk tim Digital Marketing, Sales, dan Business Development 1sLabs."
        />
        <link rel="canonical" href="https://1slabs.my.id/digital-marketing" />
        <meta property="og:title" content="1sLabs Digital Marketing Playbook & Knowledge Base" />
        <meta
          property="og:description"
          content="Panduan operasional pemasaran, katalog layanan terverifikasi, strategi prospecting, dan template komunikasi resmi 1sLabs."
        />
        <meta property="og:url" content="https://1slabs.my.id/digital-marketing" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Top Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[420px] bg-gradient-to-b from-blue-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Official 1sLabs Header */}
      <Header />

      {/* Sticky Sub-Header Bar (Navigation Drawer Button, Breadcrumb, Global Search, Quick Reference) */}
      <div className="sticky top-16 sm:top-20 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-white/85 dark:bg-gray-900/85 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu Toggle & Breadcrumb */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-gray-800 cursor-pointer shrink-0"
              aria-label="Buka Daftar Isi Playbook"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs truncate">
              <Link to="/" className="text-neutral-500 hover:text-blue-600 transition-colors hidden sm:inline">
                1sLabs
              </Link>
              <span className="text-neutral-400 hidden sm:inline">/</span>
              <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-mono text-[10px] font-bold shrink-0">
                PLAYBOOK
              </span>
              <span className="font-bold text-neutral-900 dark:text-white truncate hidden md:inline">
                Digital Marketing &amp; Sales Enablement
              </span>
            </div>
          </div>

          {/* Center: Global Instant Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Cari layanan, template WA, keyword Google Maps, funnel, KPI..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800/90 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="absolute right-2 top-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Global Search Dropdown Results */}
            {globalSearch.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-gray-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto">
                <div className="px-3.5 py-2 bg-neutral-50 dark:bg-gray-800/80 text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                  <span>Hasil Pencarian Dokumentasi ({globalSearchResults.length})</span>
                  <button
                    type="button"
                    onClick={() => setGlobalSearch('')}
                    className="text-blue-600 hover:underline"
                  >
                    Tutup
                  </button>
                </div>
                {globalSearchResults.length === 0 ? (
                  <div className="p-5 text-center text-xs text-neutral-500">
                    Tidak ditemukan hasil untuk "{globalSearch}". Coba kata kunci seperti "company profile", "POS", "hosting", "klinik", atau "whatsapp".
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {globalSearchResults.map((res, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setGlobalSearch('');
                          scrollToSection(res.sectionId);
                          if (res.action) res.action();
                        }}
                        className="w-full text-left p-3 hover:bg-blue-50/60 dark:hover:bg-gray-800/70 transition-colors cursor-pointer block"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white">
                            {res.title}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-[10px] font-semibold shrink-0">
                            {res.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mt-0.5">
                          {res.snippet}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Quick Reference Cheat Sheet & Internal Dashboard Link */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsQuickRefOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 dark:text-blue-600" />
              <span className="hidden sm:inline">Quick Reference</span>
              <span className="sm:hidden">Cheat Sheet</span>
            </button>

            <Link
              to={canAccessAdmin ? '/admin?tab=marketing-overview' : '/login?redirect=/admin'}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/70 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Marketing Dashboard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Layout Container (Sidebar + Main Documentation Content) */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-start gap-6 lg:gap-8">
          {/* ================================================================= */}
          {/* LEFT SIDEBAR NAVIGATION (DESKTOP COLLAPSIBLE)                     */}
          {/* ================================================================= */}
          <aside
            className={`hidden lg:flex flex-col sticky top-36 max-h-[calc(100vh-10rem)] bg-white dark:bg-gray-900/90 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl shadow-sm transition-all duration-300 shrink-0 overflow-hidden ${
              isSidebarCollapsed ? 'w-16' : 'w-72'
            }`}
          >
            {/* Sidebar Header */}
            <div className="p-3.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              {!isSidebarCollapsed && (
                <div className="px-1">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Knowledge Base
                  </div>
                  <div className="text-xs font-extrabold text-neutral-900 dark:text-white">
                    Daftar Modul Playbook
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="p-1.5 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-gray-800 cursor-pointer mx-auto"
                title={isSidebarCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
              >
                {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            {/* Sidebar Links */}
            <nav className="p-2.5 space-y-1 overflow-y-auto flex-1">
              {PLAYBOOK_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    title={sec.label}
                    className={`w-full flex items-center justify-between rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                      isSidebarCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'
                    } ${
                      isActive
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-gray-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-blue-400 dark:text-blue-600' : 'text-neutral-400'
                        }`}
                      />
                      {!isSidebarCollapsed && <span className="truncate">{sec.label}</span>}
                    </div>
                    {!isSidebarCollapsed && sec.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
                          isActive
                            ? 'bg-white/15 dark:bg-neutral-900/10 text-white dark:text-neutral-900'
                            : 'bg-neutral-100 dark:bg-gray-800 text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {sec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Sidebar Footer Help Box */}
            {!isSidebarCollapsed && (
              <div className="p-3.5 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-gray-950/40 space-y-2">
                <div className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Butuh Koordinasi Tim?</span>
                </div>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  Hubungi Owner / Technical Lead jika menemukan prospek dengan kebutuhan custom di luar katalog standar.
                </p>
                <a
                  href="https://wa.me/6285156296580"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3 h-3" />
                  <span>Hotline Internal 1sLabs</span>
                </a>
              </div>
            )}
          </aside>

          {/* ================================================================= */}
          {/* MAIN DOCUMENTATION CONTENT                                        */}
          {/* ================================================================= */}
          <main className="flex-1 min-w-0 space-y-10 sm:space-y-14">
            {/* =============================================================== */}
            {/* SECTION A: OVERVIEW / INTRODUCTION & LIVE SUMMARY DASHBOARD     */}
            {/* =============================================================== */}
            <section id="overview" className="scroll-mt-36 space-y-6">
              {/* Hero Welcome Card */}
              <div className="rounded-3xl p-6 sm:p-8 lg:p-10 bg-white dark:bg-gray-900 border border-neutral-200/90 dark:border-neutral-800 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

                <div className="max-w-4xl space-y-4 relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Internal Digital Marketing Knowledge Base &amp; Sales Enablement Platform</span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-['Mori',_sans-serif] leading-tight">
                    1sLabs Digital Marketing Playbook
                  </h1>

                  <p className="text-xs sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    Pusat pembelajaran, katalog produk terverifikasi, dan panduan kerja operasional untuk seluruh anggota tim{' '}
                    <strong className="text-neutral-900 dark:text-white">
                      Digital Marketing, Sales, dan Business Development 1sLabs
                    </strong>
                    . Dokumentasi ini disusun berdasarkan audit faktual terhadap sistem, source code, halaman layanan, dan infrastruktur yang benar-benar berjalan di{' '}
                    <Link to="/" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                      1slabs.my.id
                    </Link>
                    .
                  </p>

                  {/* Quick Jump Action Buttons */}
                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('services-catalog')}
                      className="px-4 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Eksplorasi Katalog Layanan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('outreach-playbook')}
                      className="px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Salin Template Outreach</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('lead-generation')}
                      className="px-4 py-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-neutral-800 dark:text-neutral-200 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Tutorial Prospecting</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Documentation Summary Dashboard (Computed from actual playbook data) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                <div
                  onClick={() => scrollToSection('services-catalog')}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:border-blue-400 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                      Layanan Terverifikasi
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono">
                    {realStats.verifiedServicesCount}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    {realStats.corePlaybooksCount} modul playbook mendalam
                  </div>
                </div>

                <div
                  onClick={() => scrollToSection('services-catalog')}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:border-blue-400 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                      Kategori Layanan
                    </span>
                    <Layers className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono">
                    {realStats.serviceCategoriesCount}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    Web, Software, Hosting, Advisory
                  </div>
                </div>

                <div
                  onClick={() => scrollToSection('outreach-playbook')}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:border-blue-400 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                      Template &amp; Panduan
                    </span>
                    <FileText className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono">
                    {realStats.totalTemplatesCount}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    Skrip WA, Email, DM &amp; Pitch siap salin
                  </div>
                </div>

                <div
                  onClick={() => scrollToSection('lead-generation')}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:border-blue-400 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                      Channel &amp; Sumber Lead
                    </span>
                    <Megaphone className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono">
                    {realStats.totalChannelsCount} / {realStats.totalProspectingSources}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    {realStats.totalChannelsCount} kanal outreach &bull; {realStats.totalProspectingSources} sumber riset
                  </div>
                </div>

                <div
                  onClick={() => scrollToSection('sales-funnel')}
                  className="col-span-2 sm:col-span-1 p-4 sm:p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:border-blue-400 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                      Tahapan Sales Funnel
                    </span>
                    <GitMerge className="w-4 h-4 text-purple-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono">
                    {realStats.totalFunnelStages}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    Dari Market Research hingga Retention
                  </div>
                </div>
              </div>

              {/* Purpose, Target Users, How to Use, and Activity Overview Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    01
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Apa Itu Playbook Ini?
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Ensiklopedia kerja internal yang menyatukan pengetahuan produk, daftar harga aktual, profil target pasar, tutorial mencari prospek, hingga skrip percakapan siap salin dalam satu halaman interaktif.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                    02
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Siapa yang Menggunakan?
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Seluruh anggota Digital Marketing, Sales, dan Business Development 1sLabs — termasuk anggota baru, mahasiswa, atau freelancer yang belum memiliki latar belakang teknis IT.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    03
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Cara Menggunakan Panduan
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Pelajari Modul B &amp; C untuk memahami apa yang dijual 1sLabs, gunakan Modul D &amp; E saat mencari prospek, salin template di Modul F saat menghubungi klien, dan pantau checklist di Modul L.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                    04
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Gambaran Aktivitas Marketing
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Mengidentifikasi bisnis yang belum punya website/sistem atau websitenya bermasalah, melakukan pendekatan personal yang edukatif, dan mengarahkan mereka ke sesi konsultasi teknis gratis.
                  </p>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION B: ABOUT 1SLABS & BRAND POSITIONING                     */}
            {/* =============================================================== */}
            <section id="about-1slabs" className="scroll-mt-36 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                    Section B &bull; Company Identity &amp; Positioning
                  </span>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                    Tentang 1sLabs &amp; Brand Positioning
                  </h2>
                </div>
                <p className="text-xs text-neutral-500 max-w-md">
                  Seluruh fakta di bawah ini bersumber dari kondisi aktual perusahaan dan kode sumber resmi 1sLabs.
                </p>
              </div>

              {/* 1 & 2. Company Background & Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    1. Company Background
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {ABOUT_1SLABS_DATA.companyBackground}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    2. Company Overview
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {ABOUT_1SLABS_DATA.companyOverview}
                  </p>
                </div>
              </div>

              {/* 3, 4, 5. Vision & Mission, Business Positioning, Target Market */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      3. Vision &amp; Mission (Berdasarkan Komitmen Aktual)
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white leading-relaxed bg-neutral-50 dark:bg-gray-800/70 p-3.5 rounded-2xl border border-neutral-200/70 dark:border-neutral-700">
                    Visi: "{ABOUT_1SLABS_DATA.visionAndMission.vision}"
                  </p>
                  <ul className="space-y-2 pt-1">
                    {ABOUT_1SLABS_DATA.visionAndMission.missions.map((m, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-neutral-400 italic pt-1">
                    Catatan: {ABOUT_1SLABS_DATA.visionAndMission.note}
                  </p>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-5">
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-neutral-900 to-slate-900 text-white border border-neutral-800 space-y-2.5 flex-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-400">
                      4. Business Positioning
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                      "{ABOUT_1SLABS_DATA.businessPositioning}"
                    </p>
                  </div>

                  <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                      5. Ringkasan Target Market
                    </div>
                    <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      {ABOUT_1SLABS_DATA.targetMarketSummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* 6. Unique Selling Proposition (USP) & 8. Core Value Proposition */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    6. Unique Selling Proposition (USP) &amp; 8. Value Proposition
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
                    Apa yang Membuat 1sLabs Berbeda dari Software House atau Hosting Biasa?
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ABOUT_1SLABS_DATA.uniqueSellingPropositions.map((usp, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-700/80 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                          {usp.title}
                        </h4>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed pl-8">
                        {usp.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {ABOUT_1SLABS_DATA.coreValues.map((val, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/50 space-y-1"
                    >
                      <div className="text-xs font-bold text-blue-700 dark:text-blue-300">
                        Prinsip 0{i + 1}: {val.title}
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {val.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7, 9, 10. Brand Personality, Why Choose 1sLabs, Competitive Advantages */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    7. Brand Personality
                  </div>
                  <div className="space-y-2.5">
                    {ABOUT_1SLABS_DATA.brandPersonality.map((bp, i) => (
                      <div key={i} className="text-xs">
                        <span className="font-bold text-neutral-900 dark:text-white">{bp.trait}: </span>
                        <span className="text-neutral-600 dark:text-neutral-400">{bp.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    9. Why Choose 1sLabs?
                  </div>
                  <ul className="space-y-2">
                    {ABOUT_1SLABS_DATA.whyChoose1sLabs.map((w, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    10. Competitive Advantages
                  </div>
                  <ul className="space-y-2">
                    {ABOUT_1SLABS_DATA.competitiveAdvantages.map((ca, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{ca}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 4 Elevator Pitches (Ready to Copy) */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-5">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Elevator Pitch Resmi (Siap Salin)
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
                    Cara Memperkenalkan 1sLabs kepada Calon Pelanggan
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ELEVATOR_PITCHES.map((pitch) => (
                    <div
                      key={pitch.id}
                      className="p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                              {pitch.title}
                            </h4>
                            <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                              {pitch.durationOrContext}
                            </span>
                          </div>
                          <CopyButton text={pitch.script} label="Salin Pitch" />
                        </div>
                        <p className="text-xs text-neutral-800 dark:text-neutral-200 leading-relaxed bg-white dark:bg-gray-900 p-3.5 rounded-xl border border-neutral-200/70 dark:border-neutral-700">
                          "{pitch.script}"
                        </p>
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        <strong>Kapan digunakan:</strong> {pitch.whenToUse}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guardrails: Verified Facts vs Forbidden Claims */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-6 rounded-3xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Fakta Terverifikasi (Wajib Digunakan)</span>
                  </div>
                  <ul className="space-y-2">
                    {ABOUT_1SLABS_DATA.verifiedFactsVsForbiddenClaims.verifiedFacts.map((vf, i) => (
                      <li key={i} className="text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-2">
                        <span className="font-bold text-emerald-600">&bull;</span>
                        <span>{vf}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-3xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Klaim yang Dilarang (Jangan Digunakan Saat Promosi)</span>
                  </div>
                  <ul className="space-y-2">
                    {ABOUT_1SLABS_DATA.verifiedFactsVsForbiddenClaims.forbiddenClaims.map((fc, i) => (
                      <li key={i} className="text-xs text-rose-950 dark:text-rose-200 flex items-start gap-2">
                        <span className="font-bold text-rose-600">&bull;</span>
                        <span>{fc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION C: PRODUCTS & SERVICES CATALOG & AUDIT INVENTORY        */}
            {/* =============================================================== */}
            <section id="services-catalog" className="scroll-mt-36 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                    Section C &bull; Core Sales Enablement Catalog
                  </span>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                    Katalog Produk, Layanan &amp; Inventaris Hasil Audit
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Klik tombol <strong>"Pelajari Strategi Marketing"</strong> pada kartu layanan mana pun untuk membuka 9 modul panduan penjualan lengkap beserta template siap salin.
                  </p>
                </div>

                {/* Switcher: Interactive Cards vs Audit Inventory Table */}
                <div className="inline-flex p-1 rounded-2xl bg-neutral-200/70 dark:bg-gray-800 border border-neutral-300/60 dark:border-neutral-700 self-start">
                  <button
                    type="button"
                    onClick={() => setServiceViewMode('cards')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      serviceViewMode === 'cards'
                        ? 'bg-white dark:bg-gray-900 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Katalog Layanan Interaktif ({PLAYBOOK_SERVICES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceViewMode('audit-table')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      serviceViewMode === 'audit-table'
                        ? 'bg-white dark:bg-gray-900 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Tabel Inventaris Hasil Audit ({AUDIT_INVENTORY_TABLE.length})
                  </button>
                </div>
              </div>

              {serviceViewMode === 'cards' ? (
                <div className="space-y-6">
                  {/* Category Filter & Service Search Bar */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-gray-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        'Semua',
                        'Website & Landing Page',
                        'Custom Software & Sistem',
                        'Cloud Hosting & Infrastruktur',
                        'Maintenance & Consulting'
                      ].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedServiceCategory(cat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            selectedServiceCategory === cat
                              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                              : 'bg-neutral-100 dark:bg-gray-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full md:w-64">
                      <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={serviceSearchQuery}
                        onChange={(e) => setServiceSearchQuery(e.target.value)}
                        placeholder="Filter nama layanan..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Services Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredServices.map((srv) => (
                      <div
                        key={srv.id}
                        className="rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200/90 dark:border-neutral-800 hover:border-blue-400/70 dark:hover:border-blue-500/60 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
                      >
                        <div>
                          {/* Browser Mockup Preview */}
                          <div className="p-3 sm:p-4 pb-0">
                            <BrowserMockup
                              src={srv.screenshotUrl}
                              urlLabel={srv.urlLabel}
                              actualUrl={srv.actualUrl}
                              caption={srv.screenshotCaption}
                              onZoom={handleOpenZoom}
                              compact={true}
                            />
                          </div>

                          {/* Card Body */}
                          <div className="p-5 sm:p-6 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                                {srv.category}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  srv.statusBadgeColor === 'emerald'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                                    : srv.statusBadgeColor === 'blue'
                                    ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {srv.status}
                              </span>
                            </div>

                            <h3 className="text-base sm:text-xl font-extrabold text-neutral-900 dark:text-white leading-snug">
                              {srv.name}
                            </h3>

                            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                              {srv.shortDesc}
                            </p>

                            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200/70 dark:border-neutral-700/70 space-y-2 text-xs">
                              <div>
                                <span className="font-bold text-neutral-900 dark:text-white">Manfaat Utama: </span>
                                <span className="text-neutral-600 dark:text-neutral-300">{srv.primaryBenefit}</span>
                              </div>
                              <div>
                                <span className="font-bold text-neutral-900 dark:text-white">Target Pelanggan: </span>
                                <span className="text-neutral-600 dark:text-neutral-300">{srv.targetCustomerSummary}</span>
                              </div>
                              <div className="pt-1 border-t border-neutral-200/60 dark:border-neutral-700 flex items-center justify-between">
                                <span className="text-[11px] text-neutral-500">Panduan Harga:</span>
                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                  {srv.indicativePrice}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedServiceModal(srv)}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Pelajari Strategi Marketing (9 Modul)</span>
                          </button>

                          <Link
                            to={srv.actualUrl}
                            className="py-2.5 px-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-neutral-700 dark:text-neutral-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                            title="Buka halaman layanan aktual"
                          >
                            <span>Halaman</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* SUB-TAB 2: AUDIT INVENTORY TABLE (12 SERVICES) */
                <div className="bg-white dark:bg-gray-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                        Tabel Inventaris Hasil Audit Layanan &amp; Produk 1sLabs
                      </h3>
                      <p className="text-xs text-neutral-500">
                        Klasifikasi faktual berdasarkan observasi halaman publik, Customer Portal, dan kode sumber.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold w-fit">
                      {AUDIT_INVENTORY_TABLE.length} Layanan Terklasifikasi
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-50 dark:bg-gray-800/80 text-neutral-600 dark:text-neutral-300 border-b border-neutral-200 dark:border-neutral-800">
                        <tr>
                          <th className="py-3 px-4 font-bold">Nama Layanan &amp; Kategori</th>
                          <th className="py-3 px-4 font-bold">Status Verifikasi</th>
                          <th className="py-3 px-4 font-bold">Deskripsi &amp; Solusi 1sLabs</th>
                          <th className="py-3 px-4 font-bold">Target &amp; Masalah Pelanggan</th>
                          <th className="py-3 px-4 font-bold">Link &amp; Bukti Visual</th>
                          <th className="py-3 px-4 font-bold">Potensi Pemasaran</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {AUDIT_INVENTORY_TABLE.map((row, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50/70 dark:hover:bg-gray-800/40 align-top">
                            <td className="py-3.5 px-4 min-w-[180px]">
                              <div className="font-bold text-neutral-900 dark:text-white">{row.serviceName}</div>
                              <div className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5">{row.category}</div>
                            </td>
                            <td className="py-3.5 px-4 min-w-[150px]">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  row.status === 'Aktif & Terverifikasi'
                                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                    : row.status === 'Tersedia via Konsultasi'
                                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                                    : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 min-w-[240px] space-y-1">
                              <p className="text-neutral-700 dark:text-neutral-300">{row.description}</p>
                              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                                <strong>Solusi:</strong> {row.solutionOffered}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 min-w-[220px] space-y-1">
                              <p className="text-neutral-800 dark:text-neutral-200">
                                <strong>Target:</strong> {row.targetCustomer}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                <strong>Masalah:</strong> {row.customerProblem}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 min-w-[150px] space-y-2">
                              <Link
                                to={row.actualUrl}
                                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-mono text-[11px] hover:underline"
                              >
                                <span>{row.actualUrl}</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenZoom(row.visualEvidence, row.serviceName)}
                                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-gray-800 hover:bg-neutral-200 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer"
                                >
                                  Lihat Screenshot
                                </button>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 min-w-[180px] text-neutral-600 dark:text-neutral-300">
                              {row.marketingPotential}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* SECTION D: TARGET MARKET & CUSTOMER SEGMENTATION                */}
            {/* =============================================================== */}
            <section id="target-market" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section D &bull; Customer Segmentation &amp; Mapping
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Target Market &amp; Matriks Kesesuaian Layanan
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Pilih salah satu dari 7 segmen pelanggan di bawah untuk melihat karakteristik, kebutuhan teknologi, channel pendekatan, dan contoh pesan penawarannya.
                </p>
              </div>

              {/* 7 Segments Selector Pills */}
              <div className="flex flex-wrap gap-2">
                {TARGET_SEGMENTS_DATA.map((seg) => {
                  const isActive = seg.id === activeSegmentId;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setActiveSegmentId(seg.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-blue-400'
                      }`}
                    >
                      {seg.name}
                    </button>
                  );
                })}
              </div>

              {/* Active Segment Detail Card */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-bold">
                      {currentSegment.badge}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-extrabold text-neutral-900 dark:text-white mt-1">
                      {currentSegment.name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentSegment.approachChannels.map((ch, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-xl bg-neutral-100 dark:bg-gray-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200"
                      >
                        Channel: {ch}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                      Karakteristik Segmen
                    </h4>
                    <ul className="space-y-1.5">
                      {currentSegment.characteristics.map((c, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <span className="text-blue-600 font-bold">&bull;</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Permasalahan Umum
                    </h4>
                    <ul className="space-y-1.5">
                      {currentSegment.commonProblems.map((p, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <span className="text-rose-500 font-bold">&bull;</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Kebutuhan Teknologi &amp; Layanan Relevan
                    </h4>
                    <ul className="space-y-1.5">
                      {currentSegment.techNeeds.map((t, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/50 space-y-2">
                    <div className="text-xs font-bold text-blue-700 dark:text-blue-300">
                      Cara Menemukan Calon Pelanggan Segmen Ini:
                    </div>
                    <ul className="space-y-1.5">
                      {currentSegment.howToFind.map((h, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <span className="font-mono font-bold text-blue-600">{i + 1}.</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-blue-200/60 dark:border-blue-900/50 text-xs">
                      <strong>Marketing Angle:</strong> {currentSegment.marketingAngle}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        Contoh Pesan Penawaran Segmen Ini
                      </span>
                      <CopyButton text={currentSegment.samplePitch} label="Salin Pesan" />
                    </div>
                    <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed bg-white dark:bg-gray-900 p-3.5 rounded-xl border border-neutral-200/80 dark:border-neutral-700">
                      {currentSegment.samplePitch}
                    </p>
                  </div>
                </div>
              </div>

              {/* Segment - Service Relationship Matrix Table */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-neutral-200 dark:border-neutral-800">
                  <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                    Matriks Hubungan Target Pelanggan &amp; Rekomendasi Layanan
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Gunakan matriks ini agar tidak menawarkan produk secara sembarangan kepada calon pelanggan.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 dark:bg-gray-800 text-neutral-600 dark:text-neutral-300 border-b border-neutral-200 dark:border-neutral-800">
                      <tr>
                        <th className="py-3 px-4 font-bold">Segmen Target</th>
                        <th className="py-3 px-4 font-bold">Contoh Bisnis</th>
                        <th className="py-3 px-4 font-bold">Kebutuhan Utama</th>
                        <th className="py-3 px-4 font-bold">Layanan Potensial 1sLabs</th>
                        <th className="py-3 px-4 font-bold">Penawaran Pembuka (Entry Offer)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {SEGMENT_SERVICE_MATRIX.map((row, i) => (
                        <tr key={i} className="hover:bg-neutral-50/70 dark:hover:bg-gray-800/40">
                          <td className="py-3.5 px-4 font-bold text-neutral-900 dark:text-white">
                            {row.targetSegment}
                          </td>
                          <td className="py-3.5 px-4 text-neutral-600 dark:text-neutral-300">
                            {row.exampleBusiness}
                          </td>
                          <td className="py-3.5 px-4 text-neutral-700 dark:text-neutral-300">
                            {row.primaryNeed}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {row.recommendedServices.map((rs, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold text-[11px]"
                                >
                                  {rs}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-neutral-700 dark:text-neutral-300">
                            <div>{row.entryOffer}</div>
                            <Link
                              to={row.actualUrl}
                              className="text-[11px] font-mono text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 mt-0.5"
                            >
                              <span>{row.actualUrl}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION E: LEAD GENERATION & PROSPECTING GUIDE                  */}
            {/* =============================================================== */}
            <section id="lead-generation" className="scroll-mt-36 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                    Section E &bull; Prospecting Tutorial &amp; Lead Qualification
                  </span>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                    Panduan Mencari Prospek (11 Sumber) &amp; Kualifikasi Lead
                  </h2>
                </div>

                {/* Category Filter for 11 Prospecting Sources */}
                <div className="flex flex-wrap gap-1.5">
                  {['Semua', 'Search & Maps', 'Social Media', 'B2B & Directories', 'Internal 1sLabs Engine'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setProspectCategoryFilter(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                          prospectCategoryFilter === cat
                            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                            : 'bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* 11 Prospecting Platforms Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredProspectingPlatforms.map((plat) => (
                  <div
                    key={plat.id}
                    className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                            {plat.category}
                          </span>
                          <h3 className="text-base sm:text-lg font-extrabold text-neutral-900 dark:text-white mt-1">
                            {plat.platformName}
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                        <strong>Tujuan:</strong> {plat.purpose}
                      </p>

                      {/* Step-by-step search */}
                      <div className="space-y-1.5">
                        <div className="text-xs font-bold text-neutral-900 dark:text-white">
                          Langkah Pencarian:
                        </div>
                        <ol className="space-y-1">
                          {plat.howToSearch.map((step, idx) => (
                            <li key={idx} className="text-xs text-neutral-600 dark:text-neutral-400 flex items-start gap-2">
                              <span className="font-mono font-bold text-blue-600 shrink-0">{idx + 1}.</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Copyable Queries */}
                      <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200/80 dark:border-neutral-700 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-neutral-700 dark:text-neutral-300">
                            Contoh Query / Kata Kunci (Klik Copy):
                          </span>
                          <CopyButton text={plat.sampleQueries.join('\n')} label="Salin Semua" />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {plat.sampleQueries.map((q, idx) => (
                            <div
                              key={idx}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-700 text-[11px] font-mono text-neutral-800 dark:text-neutral-200"
                            >
                              <span>{q}</span>
                              <CopyButton text={q} label="Copy" className="!px-1.5 !py-0.5 !text-[10px]" />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Criteria & How to Identify Need */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800/40 border border-neutral-200/60 dark:border-neutral-800">
                          <div className="font-bold text-neutral-900 dark:text-white mb-1">
                            Kriteria Prospek:
                          </div>
                          <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
                            {plat.prospectCriteria.map((c, i) => (
                              <li key={i}>&bull; {c}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800/40 border border-neutral-200/60 dark:border-neutral-800">
                          <div className="font-bold text-neutral-900 dark:text-white mb-1">
                            Cara Identifikasi Kebutuhan:
                          </div>
                          <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
                            {plat.howToIdentifyNeed.map((n, i) => (
                              <li key={i}>&bull; {n}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Real Research Example Box */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-900 dark:text-emerald-300">
                          Contoh Hasil Riset: {plat.researchExample.businessName}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                          {plat.researchExample.category}
                        </span>
                      </div>
                      <p className="text-neutral-700 dark:text-neutral-300">
                        <strong>Temuan:</strong> {plat.researchExample.finding}
                      </p>
                      <p className="text-emerald-800 dark:text-emerald-300 font-semibold">
                        <strong>Rekomendasi:</strong> {plat.researchExample.recommendedService}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Lead Qualification Tiers (Hot, Warm, Cold, Not Qualified) */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Lead Qualification Framework
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
                    Cara Menentukan Kelayakan &amp; Kategori Prospek
                  </h3>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <div className="text-xs font-bold text-neutral-900 dark:text-white">
                    8 Indikator Utama Bisnis Layak Menjadi Prospek 1sLabs:
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {LEAD_QUALIFICATION_CHECKLIST_INDICATORS.map((ind, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{ind}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {LEAD_QUALIFICATION_TIERS.map((t) => (
                    <div
                      key={t.tier}
                      className={`p-5 rounded-2xl border flex flex-col justify-between space-y-3 ${
                        t.badgeColor === 'rose'
                          ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                          : t.badgeColor === 'amber'
                          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                          : t.badgeColor === 'blue'
                          ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60'
                          : 'bg-neutral-50 dark:bg-gray-800/40 border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              t.badgeColor === 'rose'
                                ? 'bg-rose-600 text-white'
                                : t.badgeColor === 'amber'
                                ? 'bg-amber-500 text-white'
                                : t.badgeColor === 'blue'
                                ? 'bg-blue-600 text-white'
                                : 'bg-neutral-600 text-white'
                            }`}
                          >
                            {t.tier}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white leading-snug">
                          {t.summary}
                        </p>
                        <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                          {t.indicators.map((ind, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="font-bold">&bull;</span>
                              <span>{ind}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-neutral-200/60 dark:border-neutral-700/60 space-y-1 text-[11px]">
                        <div className="font-bold text-neutral-900 dark:text-white">
                          Tindakan: <span className="font-normal text-neutral-600 dark:text-neutral-300">{t.recommendedAction}</span>
                        </div>
                        <div className="font-mono text-blue-600 dark:text-blue-400 font-semibold">
                          SLA: {t.slaResponse}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION F: OUTREACH & COMMUNICATION PLAYBOOK                    */}
            {/* =============================================================== */}
            <section id="outreach-playbook" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section F &bull; Multi-Channel Communication Scripts
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Outreach &amp; Communication Playbook (6 Channel)
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Pilih channel komunikasi untuk melihat strategi pendekatan, Do &amp; Don't, serta 5 skrip pesan siap salin (pesan pertama, follow-up, saat tertarik, saat menolak, dan ajakan konsultasi).
                </p>
              </div>

              {/* 4 Golden Rules of Outreach Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-amber-950 dark:text-amber-200">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Anti-Spam:</strong> Jangan gunakan satu pesan massal tanpa menyebut nama bisnis &amp; hasil riset.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Personal &amp; Kontekstual:</strong> Sebutkan kondisi nyata website atau Instagram mereka.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Kejujuran Teknis:</strong> Jangan menjanjikan hasil instan yang tidak dapat dijamin.</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Hormati Penolakan:</strong> Jika prospek meminta tidak dihubungi lagi, segera tandai Opt-out.</span>
                </div>
              </div>

              {/* Channel Selector Tabs */}
              <div className="flex flex-wrap gap-2">
                {OUTREACH_CHANNELS_DATA.map((ch) => {
                  const isActive = ch.id === activeOutreachChannelId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveOutreachChannelId(ch.id)}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                          : 'bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-blue-400'
                      }`}
                    >
                      {ch.channelName}
                    </button>
                  );
                })}
              </div>

              {/* Selected Channel Detail & 5 Templates */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-6">
                <div className="space-y-2 border-b border-neutral-100 dark:border-neutral-800 pb-4">
                  <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                    Cocok Untuk: {currentOutreachChannel.bestFor}
                  </div>
                  <h3 className="text-lg sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    {currentOutreachChannel.channelName}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    <strong>Strategi Pendekatan:</strong> {currentOutreachChannel.approachStrategy}
                  </p>
                </div>

                {/* Do and Don't Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      DO (Wajib Dilakukan)
                    </div>
                    <ul className="space-y-1.5">
                      {currentOutreachChannel.dos.map((d, i) => (
                        <li key={i} className="text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                      DON'T (Jangan Dilakukan)
                    </div>
                    <ul className="space-y-1.5">
                      {currentOutreachChannel.donts.map((d, i) => (
                        <li key={i} className="text-xs text-rose-950 dark:text-rose-200 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 5 Copyable Templates */}
                <div className="space-y-4">
                  {[
                    {
                      label: '1. Template Pesan Pertama (Initial Outreach)',
                      tag: 'First Touch',
                      text: currentOutreachChannel.templates.firstMessage
                    },
                    {
                      label: '2. Template Follow-up (H+3 / H+7)',
                      tag: 'Follow-up',
                      text: currentOutreachChannel.templates.followUp
                    },
                    {
                      label: '3. Template Ketika Calon Pelanggan Tertarik',
                      tag: 'Positive Reply',
                      text: currentOutreachChannel.templates.whenInterested
                    },
                    {
                      label: '4. Template Ketika Calon Pelanggan Menolak / Belum Butuh',
                      tag: 'Graceful Exit',
                      text: currentOutreachChannel.templates.whenRejected
                    },
                    {
                      label: '5. Template Mengajak Konsultasi / Online Meeting (/schedule)',
                      tag: 'Booking CTA',
                      text: currentOutreachChannel.templates.inviteConsultation
                    }
                  ].map((tpl, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                            {tpl.label}
                          </h4>
                          <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold">
                            {tpl.tag}
                          </span>
                        </div>
                        <CopyButton text={tpl.text} label="Salin Template" size="sm" />
                      </div>
                      <pre className="p-3.5 rounded-xl bg-white dark:bg-gray-900 border border-neutral-200/80 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans leading-relaxed">
                        {tpl.text}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>

              {/* Service-Specific WhatsApp Variations */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Variasi Pendekatan WhatsApp per Layanan
                  </span>
                  <h3 className="text-base sm:text-xl font-bold text-neutral-900 dark:text-white mt-0.5">
                    6 Variasi Pesan Pembuka WhatsApp Sesuai Layanan yang Ditawarkan
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SERVICE_WHATSAPP_VARIATIONS.map((v, i) => (
                    <div
                      key={i}
                      className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                              {v.serviceName}
                            </h4>
                            <p className="text-[11px] text-neutral-500">{v.targetScenario}</p>
                          </div>
                          <CopyButton text={v.script} label="Salin WA" />
                        </div>
                        <pre className="p-3 rounded-xl bg-white dark:bg-gray-900 border border-neutral-200/70 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans leading-relaxed">
                          {v.script}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION G: INTERACTIVE 14-STAGE SALES FUNNEL & ROLES            */}
            {/* =============================================================== */}
            <section id="sales-funnel" className="scroll-mt-36 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                    Section G &bull; End-to-End Conversion Pipeline
                  </span>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                    Interactive Sales Funnel (14 Tahapan) &amp; Pembagian Peran
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Klik salah satu dari 14 tahapan di bawah untuk melihat tujuan, aktivitas, output, KPI, dan siapa yang bertanggung jawab.
                  </p>
                </div>

                {/* Role Filter */}
                <div className="flex flex-wrap gap-1.5">
                  {['Semua', 'Digital Marketing', 'Sales / BD', 'Owner / Lead', 'Technical Team'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setFunnelRoleFilter(role)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        funnelRoleFilter === role
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive 14-Stage Grid / Pipeline Selector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SALES_FUNNEL_STAGES.map((stage) => {
                    const isSelected = stage.stageNumber === selectedFunnelStageNum;
                    const isDimmed =
                      funnelRoleFilter !== 'Semua' && stage.responsibleRole !== funnelRoleFilter;

                    const roleBadgeClass =
                      stage.responsibleRole === 'Digital Marketing'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : stage.responsibleRole === 'Sales / BD'
                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                        : stage.responsibleRole === 'Owner / Lead'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedFunnelStageNum(stage.stageNumber)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white shadow-md'
                            : 'bg-white dark:bg-gray-900 border-neutral-200 dark:border-neutral-800 hover:border-blue-400'
                        } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-neutral-100 dark:bg-gray-800 text-neutral-700 dark:text-neutral-300'
                            }`}
                          >
                            {stage.stageNumber < 10 ? `0${stage.stageNumber}` : stage.stageNumber}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{stage.title}</div>
                            <div
                              className={`text-[10px] truncate ${
                                isSelected ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-400'
                              }`}
                            >
                              {stage.phaseGroup}
                            </div>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${roleBadgeClass}`}>
                          {stage.responsibleRole}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Funnel Stage Inspector Panel */}
                <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-gray-900 border-2 border-blue-500/60 shadow-lg space-y-4 sticky top-36">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white font-mono text-xs font-bold">
                      Tahap {selectedFunnelStage.stageNumber} dari 14
                    </span>
                    <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-gray-800 text-xs font-bold text-neutral-800 dark:text-neutral-200">
                      PIC: {selectedFunnelStage.responsibleRole}
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                      {selectedFunnelStage.phaseGroup}
                    </div>
                    <h3 className="text-xl font-extrabold text-neutral-900 dark:text-white">
                      {selectedFunnelStage.title}
                    </h3>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 text-xs space-y-1">
                    <div className="font-bold text-blue-800 dark:text-blue-300">Tujuan Tahap Ini:</div>
                    <p className="text-neutral-700 dark:text-neutral-200 leading-relaxed">
                      {selectedFunnelStage.goal}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-neutral-900 dark:text-white">
                      Aktivitas yang Dilakukan:
                    </div>
                    <ul className="space-y-1.5">
                      {selectedFunnelStage.activities.map((act, i) => (
                        <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 border border-neutral-200 dark:border-neutral-700 text-xs">
                      <div className="text-[10px] font-mono uppercase text-neutral-400 font-bold">
                        Output / Deliverable
                      </div>
                      <div className="font-semibold text-neutral-900 dark:text-white mt-0.5">
                        {selectedFunnelStage.output}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 border border-neutral-200 dark:border-neutral-700 text-xs">
                      <div className="text-[10px] font-mono uppercase text-neutral-400 font-bold">
                        Indikator Keberhasilan
                      </div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {selectedFunnelStage.successIndicator}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-neutral-500 pt-1">
                    <strong>Tools yang Digunakan:</strong> {selectedFunnelStage.toolsUsed}
                  </div>

                  {/* Next / Prev Stage Buttons */}
                  <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={selectedFunnelStageNum <= 1}
                      onClick={() => setSelectedFunnelStageNum((n) => Math.max(1, n - 1))}
                      className="px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-gray-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      &larr; Tahap Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={selectedFunnelStageNum >= 14}
                      onClick={() => setSelectedFunnelStageNum((n) => Math.min(14, n + 1))}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Tahap Selanjutnya &rarr;
                    </button>
                  </div>
                </div>
              </div>

              {/* Role Differentiation Cards (Avoiding Overlap) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ROLE_RESPONSIBILITY_MATRIX.map((r, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="text-xs font-extrabold text-neutral-900 dark:text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-600" />
                      <span>{r.role}</span>
                    </div>
                    <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      <strong>Tanggung Jawab:</strong> {r.coreFocus}
                    </p>
                    <p className="text-[11px] text-neutral-500 leading-relaxed pt-1 border-t border-neutral-100 dark:border-neutral-800">
                      <strong>Batasan:</strong> {r.boundaries}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION H: MARKETING CHANNELS & CONTENT STRATEGY                */}
            {/* =============================================================== */}
            <section id="marketing-channels" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section H &bull; Multi-Channel &amp; Content Playbook
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Strategi Channel Pemasaran &amp; 8 Kategori Konten
                </h2>
              </div>

              {/* 3 Channel Pillars: Social Media, SEO, Direct Marketing */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    1. Social Media Marketing
                  </div>
                  <div className="space-y-3">
                    {MARKETING_CHANNELS_GUIDE.socialMedia.map((sm, i) => (
                      <div key={i} className="p-3 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/70 dark:border-neutral-800 text-xs space-y-1">
                        <div className="font-bold text-neutral-900 dark:text-white">{sm.platform}</div>
                        <p className="text-neutral-600 dark:text-neutral-300 text-[11px]">{sm.focus}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    2. Organic Search / SEO &amp; Blog (/blog)
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {MARKETING_CHANNELS_GUIDE.organicSearchSeo.overview}
                  </p>
                  <ul className="space-y-2">
                    {MARKETING_CHANNELS_GUIDE.organicSearchSeo.keyPillars.map((kp, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    3. Direct Marketing (Outreach Langsung)
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {MARKETING_CHANNELS_GUIDE.directMarketing.overview}
                  </p>
                  <ul className="space-y-2">
                    {MARKETING_CHANNELS_GUIDE.directMarketing.methods.map((m, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 8 Content Categories Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CONTENT_CATEGORIES_DATA.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                          {cat.categoryName}
                        </h3>
                        <div className="flex flex-wrap gap-1">
                          {cat.bestPlatforms.map((bp, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-gray-800 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300"
                            >
                              {bp}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400">{cat.purpose}</p>
                      <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30 px-2.5 py-1.5 rounded-xl">
                        Formula: {cat.contentFormula}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200/70 dark:border-neutral-700 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-neutral-900 dark:text-white">Contoh Hook: </span>
                          <span className="text-neutral-700 dark:text-neutral-300">{cat.sampleHook}</span>
                        </div>
                        <CopyButton text={`${cat.sampleHook}\n\n${cat.sampleCta}`} label="Salin" />
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                        CTA: {cat.sampleCta}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION I: DAILY WORKFLOW & SCOPE OF WORK                       */}
            {/* =============================================================== */}
            <section id="workflow-scope" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section I &bull; Operational Responsibilities &amp; Routine
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Ruang Lingkup Pekerjaan, Daily Workflow &amp; Deliverables
                </h2>
              </div>

              {/* 11 Scope of Work Items */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <h3 className="text-base sm:text-xl font-bold text-neutral-900 dark:text-white">
                  11 Ruang Lingkup Pekerjaan Anggota Digital Marketing 1sLabs
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {SCOPE_OF_WORK_LIST.map((item) => (
                    <div
                      key={item.no}
                      className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/80 dark:border-neutral-800 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {item.no < 10 ? `0${item.no}` : item.no}
                        </span>
                        <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed pl-8">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flexible Daily Workflow + Owner-Configurable Target Settings */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                      Contoh Rutinitas Kerja Fleksibel (Daily Workflow)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Urutan blok aktivitas yang dapat dijalankan secara fleksibel sesuai jam produktif anggota tim.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {FLEXIBLE_DAILY_WORKFLOW.map((wf, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200/70 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">
                            {wf.block}
                          </div>
                          <div className="text-xs font-bold text-neutral-900 dark:text-white">
                            {wf.activity}
                          </div>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400">{wf.description}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0 w-fit">
                          Output: {wf.output}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Owner-Configurable Target Panel + 7 Deliverables */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border-2 border-blue-500/40 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                          Owner-Configurable Targets
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                          Konfigurasi Target Kerja (Fleksibel)
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => (isEditingTargets ? handleSaveTargetConfig() : setIsEditingTargets(true))}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>{isEditingTargets ? 'Simpan Target' : 'Sesuaikan Target'}</span>
                      </button>
                    </div>

                    <p className="text-xs text-neutral-500">
                      Target harian/mingguan tidak ditetapkan secara sepihak, melainkan disepakati bersama Owner 1sLabs sesuai kapasitas dan skema kerja anggota tim:
                    </p>

                    {isEditingTargets ? (
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="font-bold block mb-1">Target Riset Prospek:</label>
                          <input
                            type="text"
                            value={targetConfig.dailyResearch}
                            onChange={(e) => setTargetConfig({ ...targetConfig, dailyResearch: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Target Outreach Personal:</label>
                          <input
                            type="text"
                            value={targetConfig.dailyOutreach}
                            onChange={(e) => setTargetConfig({ ...targetConfig, dailyOutreach: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Target Follow-up:</label>
                          <input
                            type="text"
                            value={targetConfig.dailyFollowUp}
                            onChange={(e) => setTargetConfig({ ...targetConfig, dailyFollowUp: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Target Konsultasi / Meeting:</label>
                          <input
                            type="text"
                            value={targetConfig.weeklyMeetings}
                            onChange={(e) => setTargetConfig({ ...targetConfig, weeklyMeetings: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-xs">
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 flex justify-between gap-2">
                          <span className="text-neutral-500">Riset Prospek:</span>
                          <span className="font-bold text-neutral-900 dark:text-white text-right">{targetConfig.dailyResearch}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 flex justify-between gap-2">
                          <span className="text-neutral-500">Outreach Terkirim:</span>
                          <span className="font-bold text-neutral-900 dark:text-white text-right">{targetConfig.dailyOutreach}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 flex justify-between gap-2">
                          <span className="text-neutral-500">Tindak Lanjut (Follow-up):</span>
                          <span className="font-bold text-neutral-900 dark:text-white text-right">{targetConfig.dailyFollowUp}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-gray-800 flex justify-between gap-2">
                          <span className="text-neutral-500">Jadwal Konsultasi:</span>
                          <span className="font-bold text-neutral-900 dark:text-white text-right">{targetConfig.weeklyMeetings}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 7 Deliverables */}
                  <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                      7 Deliverables (Hasil Kerja yang Diharapkan)
                    </h3>
                    <div className="space-y-2">
                      {EXPECTED_DELIVERABLES.map((d, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-bold text-neutral-900 dark:text-white">{d.title}: </span>
                          <span className="text-neutral-600 dark:text-neutral-400">{d.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION J: MARKETING DASHBOARD & KPI GUIDE                      */}
            {/* =============================================================== */}
            <section id="kpi-dashboard" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section J &bull; Performance Metrics &amp; Internal System Integration
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Panduan Indikator Kinerja (KPI) &amp; Akses Marketing Dashboard
                </h2>
              </div>

              {/* 8 KPI Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {KPI_METRICS_DATA.map((kpi, idx) => (
                  <div
                    key={kpi.id}
                    className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold">
                        KPI 0{idx + 1}
                      </span>
                      <span className="text-xs font-mono text-neutral-400">{kpi.kpiName}</span>
                    </div>
                    <h3 className="text-base font-extrabold text-neutral-900 dark:text-white">
                      {kpi.kpiName}
                    </h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {kpi.explanation}
                    </p>
                    <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-gray-800 border border-neutral-200/70 dark:border-neutral-700 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                      Rumus: {kpi.formula}
                    </div>
                    <div className="text-xs text-neutral-600 dark:text-neutral-400">
                      <strong>Cara Membaca:</strong> {kpi.howToRead}
                    </div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400">
                      <strong>Tips Optimasi:</strong> {kpi.optimizationTip}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive KPI Ratio Simulator */}
              <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Kalkulator Simulasi Cara Membaca KPI
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                    Uji Coba Perhitungan Response Rate &amp; Conversion Rate
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-bold block mb-1">Outreach Sent</label>
                    <input
                      type="number"
                      min={1}
                      value={simOutreach}
                      onChange={(e) => setSimOutreach(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800 text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Prospek Membalas</label>
                    <input
                      type="number"
                      min={0}
                      value={simReplies}
                      onChange={(e) => setSimReplies(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800 text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Meeting Booked</label>
                    <input
                      type="number"
                      min={0}
                      value={simMeetings}
                      onChange={(e) => setSimMeetings(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800 text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Closed Deals</label>
                    <input
                      type="number"
                      min={0}
                      value={simDeals}
                      onChange={(e) => setSimDeals(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800 text-sm font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50">
                    <div className="text-xs text-neutral-500">Response Rate</div>
                    <div className="text-2xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                      {((simReplies / Math.max(1, simOutreach)) * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-neutral-500">({simReplies} balasan dari {simOutreach} outreach)</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50">
                    <div className="text-xs text-neutral-500">Meeting Booking Rate</div>
                    <div className="text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                      {((simMeetings / Math.max(1, simReplies)) * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-neutral-500">({simMeetings} meeting dari {simReplies} balasan)</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                    <div className="text-xs text-neutral-500">Meeting-to-Deal Conversion</div>
                    <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                      {((simDeals / Math.max(1, simMeetings)) * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-neutral-500">({simDeals} deal dari {simMeetings} konsultasi)</div>
                  </div>
                </div>
              </div>

              {/* Direct Integration with Existing 1sLabs Marketing Dashboard */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-neutral-900 via-slate-900 to-indigo-950 text-white border border-neutral-800 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Sistem Internal Terintegrasi (/admin?tab=marketing-overview)</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold">
                      1sLabs Business Lead Acquisition &amp; Marketing Dashboard
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      1sLabs sudah memiliki sistem Marketing Dashboard internal di rute <code className="text-blue-300 font-mono">/admin</code> yang dilengkapi kontrol akses berbasis role (<code className="text-blue-300 font-mono">marketing</code> &amp; <code className="text-blue-300 font-mono">super_admin</code>). Gunakan dashboard tersebut untuk menjalankan riset prospek, verifikasi DNS MX email, dan kampanye B2B.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <Link
                      to={canAccessAdmin ? '/admin?tab=marketing-overview' : '/login?redirect=/admin'}
                      className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg transition"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>{canAccessAdmin ? 'Buka Marketing Dashboard Sekarang' : 'Login ke Marketing Dashboard'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {INTERNAL_MARKETING_SYSTEM_MODULES.map((mod) => (
                    <Link
                      key={mod.tabKey}
                      to={canAccessAdmin ? `/admin?tab=${mod.tabKey}` : '/login?redirect=/admin'}
                      className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition space-y-1.5 block"
                    >
                      <div className="text-xs font-bold text-white flex items-center justify-between">
                        <span>{mod.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-relaxed">{mod.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION K: FACILITIES & WORKING GUIDELINES                      */}
            {/* =============================================================== */}
            <section id="facilities-guidelines" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section K &bull; Facilities, Qualifications &amp; Working System
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Fasilitas Pendukung, Kualifikasi &amp; Pedoman Kerja
                </h2>
              </div>

              {/* Facilities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {FACILITIES_AND_GUIDELINES.companyFacilities.map((fac, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-mono text-xs font-bold">
                      0{i + 1}
                    </div>
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{fac.title}</h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{fac.desc}</p>
                  </div>
                ))}
              </div>

              {/* Qualifications & Remote Working System */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                    Kualifikasi Anggota Digital Marketing, Sales &amp; BD
                  </h3>
                  <ul className="space-y-2">
                    {FACILITIES_AND_GUIDELINES.qualifications.map((q, i) => (
                      <li key={i} className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      <Laptop className="w-3.5 h-3.5" />
                      <span>{FACILITIES_AND_GUIDELINES.workingSystem.model}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                      Sistem Kerja Fleksibel &amp; Berbasis Hasil
                    </h3>
                    <ul className="space-y-2">
                      {FACILITIES_AND_GUIDELINES.workingSystem.highlights.map((h, i) => (
                        <li key={i} className="text-xs text-neutral-600 dark:text-neutral-300 flex items-start gap-2">
                          <span className="text-indigo-600 font-bold">&bull;</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={FACILITIES_AND_GUIDELINES.workingSystem.policyUrl}
                    className="py-2.5 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-neutral-800 dark:text-neutral-200 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Baca Dokumen Workplace &amp; Remote Policy Resmi</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Owner-Configurable Compensation Section */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border-2 border-amber-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-bold mb-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Status: {compConfig.schemeStatus}</span>
                    </div>
                    <h3 className="text-base sm:text-xl font-bold text-neutral-900 dark:text-white">
                      Skema Kompensasi, Komisi &amp; Apresiasi Kinerja
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => (isEditingComp ? handleSaveCompConfig() : setIsEditingComp(true))}
                    className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{isEditingComp ? 'Simpan Konfigurasi Owner' : 'Konfigurasi Skema (Owner)'}</span>
                  </button>
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {FACILITIES_AND_GUIDELINES.defaultCompensationNotice.explanation}
                </p>

                {isEditingComp ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
                    <div>
                      <label className="font-bold block mb-1">Struktur Komisi Deal:</label>
                      <textarea
                        rows={3}
                        value={compConfig.commissionStructure}
                        onChange={(e) => setCompConfig({ ...compConfig, commissionStructure: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">Insentif / Bonus Target KPI:</label>
                      <textarea
                        rows={3}
                        value={compConfig.bonusTerms}
                        onChange={(e) => setCompConfig({ ...compConfig, bonusTerms: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">Mekanisme Pencairan Internal:</label>
                      <textarea
                        rows={3}
                        value={compConfig.paymentSchedule}
                        onChange={(e) => setCompConfig({ ...compConfig, paymentSchedule: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-gray-800"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 space-y-1">
                      <div className="font-bold text-neutral-900 dark:text-white">1. Komisi Penjualan (Closing)</div>
                      <p className="text-neutral-600 dark:text-neutral-300">{compConfig.commissionStructure}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 space-y-1">
                      <div className="font-bold text-neutral-900 dark:text-white">2. Insentif Pencapaian KPI</div>
                      <p className="text-neutral-600 dark:text-neutral-300">{compConfig.bonusTerms}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/60 border border-neutral-200 dark:border-neutral-700 space-y-1">
                      <div className="font-bold text-neutral-900 dark:text-white">3. Mekanisme Pembayaran Internal</div>
                      <p className="text-neutral-600 dark:text-neutral-300">{compConfig.paymentSchedule}</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* =============================================================== */}
            {/* SECTION L: INTERACTIVE CHECKLISTS & QUICK REFERENCE             */}
            {/* =============================================================== */}
            <section id="checklists-quickref" className="scroll-mt-36 space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                  Section L &bull; Interactive Execution Checklists &amp; Cheat Sheet
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-['Mori',_sans-serif] mt-0.5">
                  Checklist Operasional Interaktif &amp; Quick Reference
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Centang langkah kerja Anda di bawah ini. Progress checklist tersimpan secara otomatis di browser Anda.
                </p>
              </div>

              {/* 3 Interactive Checklists */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {INTERACTIVE_CHECKLISTS_DATA.map((group) => {
                  const total = group.items.length;
                  const completed = group.items.filter((it) => checkedItems[`${group.id}_${it.id}`]).length;
                  const percent = Math.round((completed / total) * 100);

                  return (
                    <div
                      key={group.id}
                      className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm sm:text-base font-extrabold text-neutral-900 dark:text-white">
                              {group.title}
                            </h3>
                            <p className="text-[11px] text-neutral-500 mt-0.5">{group.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => resetChecklistGroup(group.id, group.items.map((i) => i.id))}
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-gray-800 cursor-pointer"
                            title="Reset Checklist"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Visual Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-neutral-500">
                              Progress: {completed} / {total} selesai
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{percent}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-gray-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        {/* Checklist Items */}
                        <div className="space-y-2 pt-1">
                          {group.items.map((item) => {
                            const key = `${group.id}_${item.id}`;
                            const isChecked = !!checkedItems[key];
                            return (
                              <label
                                key={item.id}
                                onClick={() => toggleChecklistItem(key)}
                                className={`p-3 rounded-2xl border flex items-start gap-2.5 cursor-pointer select-none transition ${
                                  isChecked
                                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/70'
                                    : 'bg-neutral-50 dark:bg-gray-800/50 border-neutral-200/80 dark:border-neutral-800 hover:border-blue-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {}}
                                  className="mt-0.5 w-4 h-4 rounded accent-emerald-600 shrink-0 cursor-pointer"
                                />
                                <div className="text-xs">
                                  <div
                                    className={`font-bold ${
                                      isChecked
                                        ? 'line-through text-neutral-400 dark:text-neutral-500'
                                        : 'text-neutral-900 dark:text-white'
                                    }`}
                                  >
                                    {item.label}
                                  </div>
                                  <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                                    {item.detail}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Inline Quick Reference Summary Card */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-800 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Quick Reference Ringkas
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white">
                      Ringkasan Cepat URL Layanan, Demo Produk &amp; Kontak Resmi
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsQuickRefOpen(true)}
                    className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold cursor-pointer"
                  >
                    Buka Panel Cheat Sheet Mengambang
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="text-xs font-bold text-neutral-900 dark:text-white">
                      Halaman Layanan &amp; Pendukung Utama
                    </div>
                    <div className="space-y-1.5">
                      {QUICK_REFERENCE_CHEATSHEET.coreUrls.slice(0, 7).map((u, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-neutral-700 dark:text-neutral-300 truncate">{u.label}</span>
                          <CopyButton text={u.url} label="Salin" className="!px-2 !py-0.5 !text-[10px]" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="text-xs font-bold text-neutral-900 dark:text-white">
                      Live Demo &amp; Prototipe Produk
                    </div>
                    <div className="space-y-1.5">
                      {QUICK_REFERENCE_CHEATSHEET.liveDemos.map((d, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-neutral-700 dark:text-neutral-300 truncate">{d.label}</span>
                          <CopyButton text={d.url} label="Salin" className="!px-2 !py-0.5 !text-[10px]" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-gray-800/50 border border-neutral-200 dark:border-neutral-800 space-y-2 text-xs">
                    <div className="font-bold text-neutral-900 dark:text-white">
                      Kontak Resmi 1sLabs
                    </div>
                    <div className="space-y-1.5 text-neutral-700 dark:text-neutral-300">
                      <div><strong>WhatsApp:</strong> {QUICK_REFERENCE_CHEATSHEET.officialContacts.whatsappNumber}</div>
                      <div><strong>Email:</strong> {QUICK_REFERENCE_CHEATSHEET.officialContacts.email}</div>
                      <div><strong>Instagram:</strong> {QUICK_REFERENCE_CHEATSHEET.officialContacts.instagram}</div>
                      <div><strong>Lokasi:</strong> {QUICK_REFERENCE_CHEATSHEET.officialContacts.location}</div>
                      <div><strong>Jam Layanan:</strong> {QUICK_REFERENCE_CHEATSHEET.officialContacts.operatingHours}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MOBILE NAVIGATION DRAWER                                            */}
      {/* =================================================================== */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-white dark:bg-gray-900 h-full overflow-y-auto p-5 shadow-2xl space-y-4 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-blue-600 font-bold">
                  1sLabs Playbook
                </div>
                <div className="text-sm font-extrabold text-neutral-900 dark:text-white">
                  Daftar Modul Dokumentasi
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-xl bg-neutral-100 dark:bg-gray-800 text-neutral-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              {PLAYBOOK_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{sec.label}</span>
                    </div>
                    {sec.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/10 dark:bg-white/10">
                        {sec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODALS & DRAWERS (9-TAB SERVICE DETAIL, LIGHTBOX, QUICK REFERENCE)  */}
      {/* =================================================================== */}
      <ServiceDetailModal
        service={selectedServiceModal}
        onClose={() => setSelectedServiceModal(null)}
        onZoomImage={handleOpenZoom}
      />

      <LightboxModal
        src={lightboxSrc}
        caption={lightboxCaption}
        onClose={() => setLightboxSrc(null)}
      />

      <QuickReferenceDrawer
        isOpen={isQuickRefOpen}
        onClose={() => setIsQuickRefOpen(false)}
      />

      {/* Official Global Footer */}
      <Footer />
    </div>
  );
};

export default DigitalMarketingPlaybookPage;

