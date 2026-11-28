import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Database,
  Layers,
  Lock,
  MessageSquare,
  Play,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { DemoRole } from '../../types';

const FEATURES = [
  {
    icon: Send,
    title: 'Smart Campaign Management',
    description:
      'Build, segment, and execute high-conversion WhatsApp broadcasts with dynamic personalization variables, delivery throttling, and real-time progress tracking.',
  },
  {
    icon: Database,
    title: 'Centralized Contact Database',
    description:
      'Organize thousands of customer records with custom tags, audience groups, CSV import/export, opt-in verification, and one-click duplicate cleaning.',
  },
  {
    icon: Smartphone,
    title: 'Multi-Account Management',
    description:
      'Connect and monitor multiple WhatsApp Business accounts and provider nodes from a unified console with automatic health scoring and latency checks.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description:
      'Track delivery rates, read receipts, audience engagement scores, and credit consumption over time with interactive visual reports.',
  },
  {
    icon: CreditCard,
    title: 'Credit & Transaction Management',
    description:
      'Transparent per-message credit estimation, instant top-up simulations, automated ledger history, and provider payout settlements.',
  },
  {
    icon: CalendarClock,
    title: 'Automated Campaign Scheduling',
    description:
      'Schedule time-zone aware campaigns in advance with configurable per-minute sending limits to maintain high account quality ratings.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Connect Your Account',
    description:
      'Link your official WhatsApp Business Platform account or select a verified gateway node with real-time health monitoring.',
    icon: Smartphone,
  },
  {
    step: '02',
    title: 'Manage Your Contacts',
    description:
      'Import contacts via CSV, deduplicate phone numbers automatically, and segment audiences by city, group, or engagement tags.',
    icon: Users,
  },
  {
    step: '03',
    title: 'Create Your Campaign',
    description:
      'Use the 6-step Campaign Wizard to pick templates, inject dynamic variables like {{name}}, configure throttling, and preview costs.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Monitor Your Results',
    description:
      'Watch live delivery progress, read rates, replies, and credit utilization from your centralized analytics dashboard.',
    icon: BarChart3,
  },
];

const PRICING_PLANS = [
  {
    name: 'Starter',
    badge: 'For Growing Teams',
    priceIDR: 'Rp 750.000',
    period: '/ month (Sample)',
    credits: '5,000 Messaging Credits included',
    description: 'Ideal for SMEs starting structured WhatsApp customer outreach and notifications.',
    features: [
      'Up to 2 Connected WhatsApp Accounts',
      '10,000 Centralized Contact Records',
      'Standard Campaign Wizard & Templates',
      'CSV Contact Import & Export',
      'Basic Delivery & Read Analytics',
      'Email Support',
    ],
    highlighted: false,
  },
  {
    name: 'Professional',
    badge: 'Most Popular',
    priceIDR: 'Rp 2.250.000',
    period: '/ month (Sample)',
    credits: '20,000 Messaging Credits included',
    description: 'Designed for high-growth brands running segmented campaigns and automated schedules.',
    features: [
      'Up to 5 Connected WhatsApp Accounts',
      '50,000 Centralized Contact Records',
      'Smart Deduplication & Audience Tagging',
      'Automated Campaign Scheduling & Throttling',
      'Dynamic Template Variables ({{name}}, {{city}})',
      'Real-Time Analytics & Priority Support',
    ],
    highlighted: true,
  },
  {
    name: 'Business',
    badge: 'Enterprise Scale',
    priceIDR: 'Rp 5.500.000',
    period: '/ month (Sample)',
    credits: '60,000 Messaging Credits included',
    description: 'Full multi-role capability for enterprises with high-volume regional broadcasts.',
    features: [
      'Unlimited Connected WhatsApp Accounts',
      'Unlimited Contact Databases & Segments',
      'Dedicated High-Throughput Routing Nodes',
      'Custom Webhook & CRM API Integration',
      'Role-Based Team Access & Audit Logs',
      '24/7 Dedicated Account Engineer',
    ],
    highlighted: false,
  },
];

const FAQ_ITEMS = [
  {
    question: 'Bagaimana konsep integrasi koneksi WhatsApp pada BlastFlow?',
    answer:
      'Pada pengembangan produk penuh (production), BlastFlow dirancang menggunakan integrasi resmi WhatsApp Business Platform (Meta Cloud API) serta manajemen multi-node terpusat. Pada versi prototype ini, proses koneksi QR Code, Pairing Code, dan pengiriman pesan ditampilkan sebagai simulasi interaktif agar Anda dapat menguji alur bisnis secara menyeluruh.',
  },
  {
    question: 'Bagaimana cara kerja pembuatan campaign dan variabel dinamis?',
    answer:
      'Melalui fitur 6-Step Create Campaign Wizard, pengguna dapat memilih database kontak, memfilter grup audiens, memilih akun WhatsApp pengirim, menggunakan template dengan variabel dinamis seperti {{name}}, {{company}}, atau {{promo_code}}, serta mengatur jadwal pengiriman dan batas kecepatan kirim per menit.',
  },
  {
    question: 'Bagaimana sistem perhitungan Credit dan Top-Up bekerja?',
    answer:
      'Setiap pengiriman pesan dihitung secara transparan berdasarkan estimasi jumlah penerima (contoh: 1 Credit per pesan). Pelanggan dapat melihat estimasi biaya sebelum campaign dijalankan, melakukan simulasi Top-Up melalui berbagai metode pembayaran, serta mengunduh riwayat mutasi kredit.',
  },
  {
    question: 'Bagaimana keamanan data kontak dan pembagian akses pengguna (Role)?',
    answer:
      'BlastFlow memisahkan hak akses ke dalam tiga dashboard utama: Client Dashboard (untuk pemilik bisnis/marketer), WhatsApp Provider Dashboard (untuk penyedia infrastruktur node), dan Admin Dashboard (untuk pengelolaan platform, keuangan, dan persetujuan withdrawal).',
  },
];

export const LandingPage: React.FC = () => {
  const { switchRole } = useBlastFlow();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewTab, setPreviewTab] = useState<'client' | 'admin' | 'provider'>('client');

  const handleLaunchRole = (role: DemoRole) => {
    switchRole(role);
    if (role === 'client') navigate('/client/overview');
    if (role === 'admin') navigate('/admin/overview');
    if (role === 'provider') navigate('/provider/overview');
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] flex flex-col">
      {/* Top Prototype Notice Bar */}
      <div className="bg-[#0F172A] text-white px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#2563EB] text-white">
              <Sparkles className="w-3 h-3" />
              Interactive Product Prototype
            </span>
            <span className="text-slate-300">
              Explore all 3 live dashboards: Client SaaS, WhatsApp Provider, and Platform Admin.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleLaunchRole('client')}
              className="text-blue-400 hover:text-blue-300 font-semibold"
            >
              Client Demo
            </button>
            <span className="text-slate-700">•</span>
            <button
              onClick={() => handleLaunchRole('provider')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Provider Demo
            </button>
            <span className="text-slate-700">•</span>
            <button
              onClick={() => handleLaunchRole('admin')}
              className="text-slate-300 hover:text-white font-semibold"
            >
              Admin Demo
            </button>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-sm">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                  {BRAND_CONFIG.productName}
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                  by {BRAND_CONFIG.developerName}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] hidden sm:block">
                WhatsApp Campaign Management Platform
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#features" className="hover:text-[#2563EB] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#2563EB] transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-[#2563EB] transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#2563EB] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0F172A] hover:bg-slate-100 transition-colors"
            >
              Login
            </Link>
            <button
              onClick={() => handleLaunchRole('client')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF6FF]/60 via-[#F8FAFC] to-white pt-12 pb-20 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#BFDBFE] shadow-subtle">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                <span className="text-xs font-semibold text-[#1D4ED8]">
                  Enterprise WhatsApp Campaign SaaS • Developed by 1sLabs
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.15]">
                Manage Your WhatsApp Campaigns in One Powerful Platform.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                Connect your business, organize your contacts, and manage WhatsApp campaigns through one centralized platform.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => handleLaunchRole('client')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-card transition-all"
                >
                  <span>Start Your Journey</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50 shadow-subtle transition-all"
                >
                  <Play className="w-4 h-4 text-[#2563EB]" />
                  <span>Explore Demo</span>
                </Link>
              </div>

              {/* Quick Role Switch Cards */}
              <div className="pt-4 border-t border-[#E2E8F0]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2.5">
                  Instant Interactive Role Preview (1-Click Access):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => handleLaunchRole('client')}
                    className="p-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-left transition-all group shadow-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                        Client Dashboard
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#2563EB]" />
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Campaigns, Contacts & Wizard
                    </p>
                  </button>

                  <button
                    onClick={() => handleLaunchRole('provider')}
                    className="p-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-left transition-all group shadow-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                        Provider Dashboard
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#2563EB]" />
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      WA Nodes, Earnings & Payout
                    </p>
                  </button>

                  <button
                    onClick={() => handleLaunchRole('admin')}
                    className="p-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-left transition-all group shadow-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                        Admin Dashboard
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#2563EB]" />
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Users, Databases & Finance
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Side Visual Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-elevated overflow-hidden">
                {/* Browser Frame Header */}
                <div className="bg-[#0F172A] px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-mono text-slate-300">
                      blastflow.1slabs.my.id/{previewTab}/overview
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
                    {(['client', 'provider', 'admin'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setPreviewTab(tab)}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize transition-colors ${
                          previewTab === tab
                            ? 'bg-[#2563EB] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dashboard Mockup Body */}
                <div className="p-5 bg-[#F8FAFC] space-y-4">
                  {/* Top Metric Row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0]">
                      <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                        {previewTab === 'client'
                          ? 'Messages Delivered'
                          : previewTab === 'provider'
                          ? 'Node Earnings'
                          : 'Platform Revenue'}
                      </p>
                      <p className="text-lg font-bold text-[#0F172A] mt-1">
                        {previewTab === 'client'
                          ? '28,241'
                          : previewTab === 'provider'
                          ? 'Rp 20,8 Jt'
                          : 'Rp 95,5 Jt'}
                      </p>
                      <span className="text-[11px] font-semibold text-[#16A34A]">
                        +18.4% vs last week
                      </span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0]">
                      <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                        {previewTab === 'client'
                          ? 'Delivery Success'
                          : previewTab === 'provider'
                          ? 'Active WA Nodes'
                          : 'Total Campaigns'}
                      </p>
                      <p className="text-lg font-bold text-[#0F172A] mt-1">
                        {previewTab === 'client'
                          ? '98.8%'
                          : previewTab === 'provider'
                          ? '4 Nodes'
                          : '153 Runs'}
                      </p>
                      <span className="text-[11px] font-semibold text-[#2563EB]">
                        Tier 3 WABA Quality
                      </span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0]">
                      <p className="text-[11px] font-semibold text-[#64748B] uppercase">
                        {previewTab === 'client'
                          ? 'Available Credits'
                          : previewTab === 'provider'
                          ? 'Payout Balance'
                          : 'Connected Accounts'}
                      </p>
                      <p className="text-lg font-bold text-[#0F172A] mt-1">
                        {previewTab === 'client'
                          ? '48,500'
                          : previewTab === 'provider'
                          ? 'Rp 8,42 Jt'
                          : '19 Active'}
                      </p>
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        Real-time ledger
                      </span>
                    </div>
                  </div>

                  {/* Active Campaign Progress Simulation Card */}
                  <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                          Live Campaign Telemetry
                        </span>
                        <h4 className="text-sm font-bold text-[#0F172A]">
                          Q4 VIP Platinum Year-End Early Access
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#16A34A] border border-emerald-200">
                        98.8% Delivered
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#2563EB] rounded-full w-[94%]" />
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                      <div className="p-2 rounded-lg bg-[#F8FAFC]">
                        <p className="text-[10px] text-[#64748B]">Target</p>
                        <p className="text-xs font-bold text-[#0F172A]">4,820</p>
                      </div>
                      <div className="p-2 rounded-lg bg-[#F8FAFC]">
                        <p className="text-[10px] text-[#64748B]">Delivered</p>
                        <p className="text-xs font-bold text-[#16A34A]">4,764</p>
                      </div>
                      <div className="p-2 rounded-lg bg-[#F8FAFC]">
                        <p className="text-[10px] text-[#64748B]">Read Rate</p>
                        <p className="text-xs font-bold text-[#2563EB]">87.9%</p>
                      </div>
                      <div className="p-2 rounded-lg bg-[#F8FAFC]">
                        <p className="text-[10px] text-[#64748B]">Replies</p>
                        <p className="text-xs font-bold text-[#0F172A]">842</p>
                      </div>
                    </div>
                  </div>

                  {/* Connected Accounts Mini Table */}
                  <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F172A]">
                        Connected WhatsApp Business Nodes
                      </span>
                      <button
                        onClick={() => handleLaunchRole(previewTab)}
                        className="text-[#2563EB] font-semibold hover:underline"
                      >
                        Open Full {previewTab.toUpperCase()} Console →
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFC]">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                          <span className="font-semibold text-[#0F172A]">
                            Nusantara Retail Official
                          </span>
                          <span className="font-mono text-[#64748B]">
                            +62 811-••••-4401
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#16A34A]">
                          Health 98%
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFC]">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                          <span className="font-semibold text-[#0F172A]">
                            IndoGateway Primary Node #01
                          </span>
                          <span className="font-mono text-[#64748B]">
                            +62 813-••••-9022
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#16A34A]">
                          Health 99%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Core Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
              Everything You Need to Scale WhatsApp Outreach
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Built with a modular multi-tenant architecture for businesses, gateway providers, and platform administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-subtle hover:shadow-card hover:border-[#BFDBFE] transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">{feat.title}</h3>
                  <p className="text-sm text-[#64748B] mt-2 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-[#F8FAFC] border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Streamlined Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
              How {BRAND_CONFIG.productName} Works
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Launch targeted WhatsApp campaigns in four structured steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle relative"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-black text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Flexible Subscription Tiers
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
              Transparent Plans for Every Stage
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Scale seamlessly as your contact database and monthly messaging volume grow.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900">
              <span>
                Catatan Prototype: Paket dan nominal harga di bawah ini masih berupa contoh simulasi (illustrative dummy pricing).
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-7 flex flex-col justify-between border transition-all ${
                  plan.highlighted
                    ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-elevated'
                    : 'bg-white text-[#0F172A] border-[#E2E8F0] shadow-subtle'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        plan.highlighted
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#EFF6FF] text-[#2563EB]'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold">{plan.priceIDR}</span>
                    <span
                      className={`text-xs ${
                        plan.highlighted ? 'text-slate-400' : 'text-[#64748B]'
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <p
                    className={`mt-1 text-xs font-semibold ${
                      plan.highlighted ? 'text-blue-400' : 'text-[#2563EB]'
                    }`}
                  >
                    {plan.credits}
                  </p>

                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      plan.highlighted ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    {plan.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-200/20 pt-5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            plan.highlighted ? 'text-blue-400' : 'text-[#2563EB]'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleLaunchRole('client')}
                  className={`mt-8 w-full py-3 px-4 rounded-xl text-xs font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                      : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB]'
                  }`}
                >
                  Try {plan.name} Plan in Demo
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-[#F8FAFC] border-t border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
              Questions About Connections, Campaigns & Security
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={item.question}
                  className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="text-sm font-bold text-[#0F172A]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#2563EB]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs text-[#64748B] leading-relaxed border-t border-slate-100 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-white py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">{BRAND_CONFIG.productName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-blue-400 border border-slate-700">
                    Prototype Demo
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {BRAND_CONFIG.attribution} • Enterprise SaaS Architecture Showcase
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleLaunchRole('client')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
              >
                Open Client Dashboard
              </button>
              <button
                onClick={() => handleLaunchRole('provider')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                Open Provider Dashboard
              </button>
              <button
                onClick={() => handleLaunchRole('admin')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                Open Admin Dashboard
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                Official WhatsApp Business Platform Concept
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-400" />
                Simulated Prototype Environment
              </span>
            </div>
            <div>
              © {new Date().getFullYear()} {BRAND_CONFIG.productName} —{' '}
              <a
                href={BRAND_CONFIG.developerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-white font-semibold hover:text-blue-400"
              >
                {BRAND_CONFIG.attribution}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

