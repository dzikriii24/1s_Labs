import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  Clock,
  Building2,
  CheckCircle2,
  ArrowRight,
  Search,
  Laptop,
  DollarSign,
  Award,
  ShieldCheck,
  Upload,
  FileText,
  X,
  Mail,
  Phone,
  Sparkles,
  Users,
  Calendar,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { api, HRPosition } from '../services/api';
import notify from '../lib/notify';

export const CareersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [positions, setPositions] = useState<HRPosition[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedArrangement, setSelectedArrangement] = useState('all');

  // Active Vacancy Detail Modal
  const [detailPosition, setDetailPosition] = useState<HRPosition | null>(null);

  // Application Form State & Ref
  const formSectionRef = useRef<HTMLDivElement | null>(null);
  const [appForm, setAppForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    position_id: '',
    domicile: '',
    education: 'S1 / D4',
    work_experience: '',
    skills: '',
    portfolio_url: '',
    resume_url: '',
    cover_letter: '',
    data_consent: false
  });
  const [isUploadingCV, setIsUploadingCV] = useState(false);
  const [uploadedCVName, setUploadedCVName] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [submittedApplication, setSubmittedApplication] = useState<any>(null);

  // Open FAQ item
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const loadCareers = async () => {
      setIsLoading(true);
      try {
        const res = await api.hr.getPublicCareers();
        if (res.success) {
          setPositions(res.positions || []);
          const prePos = searchParams.get('position');
          if (prePos) {
            setAppForm(prev => ({ ...prev, position_id: prePos }));
          } else if (res.positions && res.positions.length > 0) {
            setAppForm(prev => ({ ...prev, position_id: String(res.positions[0].id) }));
          }
        }
      } catch (err) {
        console.warn('Failed to load public careers:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadCareers();
  }, []);

  const departments = Array.from(new Set(positions.map(p => p.department)));

  const filteredPositions = positions.filter(p => {
    if (selectedDept !== 'all' && p.department !== selectedDept) return false;
    if (selectedType !== 'all' && p.employment_type !== selectedType) return false;
    if (selectedArrangement !== 'all' && (p.work_arrangement || 'remote') !== selectedArrangement) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleApplyForPosition = (pos: HRPosition) => {
    setDetailPosition(null);
    setAppForm(prev => ({ ...prev, position_id: String(pos.id) }));
    setSubmittedApplication(null);
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCVFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      notify.error('Ukuran file CV maksimal 8 MB.');
      return;
    }

    setIsUploadingCV(true);
    try {
      const res = await api.hr.uploadPublicCV(file);
      if (res.success) {
        setAppForm(prev => ({ ...prev, resume_url: res.file_url }));
        setUploadedCVName(res.original_name || file.name);
        notify.success('File CV / Resume berhasil diunggah!');
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengunggah file CV.');
    } finally {
      setIsUploadingCV(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appForm.full_name.trim() || !appForm.email.trim() || !appForm.phone.trim() || !appForm.position_id) {
      notify.error('Nama lengkap, email, nomor WhatsApp, dan posisi wajib diisi.');
      return;
    }
    if (!appForm.data_consent) {
      notify.error('Harap setujui kebijakan pemrosesan data pribadi terlebih dahulu.');
      return;
    }

    setIsSubmittingApp(true);
    try {
      const res = await api.hr.submitPublicApplication({
        full_name: appForm.full_name,
        email: appForm.email,
        phone: appForm.phone,
        position_id: parseInt(appForm.position_id, 10),
        domicile: appForm.domicile || undefined,
        education: appForm.education || undefined,
        work_experience: appForm.work_experience || undefined,
        skills: appForm.skills || undefined,
        portfolio_url: appForm.portfolio_url || undefined,
        resume_url: appForm.resume_url || undefined,
        cover_letter: appForm.cover_letter || undefined,
        data_consent: appForm.data_consent
      });

      if (res.success) {
        setSubmittedApplication(res.application);
        notify.success(res.message);
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengirim lamaran.');
    } finally {
      setIsSubmittingApp(false);
    }
  };

  const formatEmploymentType = (type: string) => {
    const map: Record<string, string> = {
      full_time: 'Full-Time',
      part_time: 'Part-Time',
      freelance: 'Freelance',
      contract: 'Contract',
      internship: 'Internship'
    };
    return map[type] || type;
  };

  const formatArrangement = (arr?: string) => {
    const map: Record<string, string> = {
      remote: 'Remote',
      hybrid: 'Hybrid',
      onsite: 'On-Site'
    };
    return map[arr || 'remote'] || 'Remote';
  };

  const splitBullets = (text?: string) => {
    if (!text) return [];
    return text
      .split(/\n+/)
      .map(s => s.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
  };

  const faqs = [
    {
      q: 'Bagaimana tahapan proses rekrutmen dan onboarding di 1sLabs?',
      a: 'Proses rekrutmen kami meliputi: (1) Pendaftaran online melalui halaman Careers ini, (2) Peninjauan portofolio & CV oleh tim HR, (3) Pemilihan jadwal interview daring mandiri via Google Meet, (4) Pengumuman kelulusan & pengiriman Link Onboarding Personal (/onboarding/{token}), serta (5) Penandatanganan NDA & Surat Perjanjian Kerja (SPK) secara digital.'
    },
    {
      q: 'Apakah seluruh posisi di 1sLabs menerapkan sistem kerja Remote-First?',
      a: 'Ya, 1sLabs beroperasi dengan budaya kerja Remote-First dan berorientasi pada kualitas hasil (output-driven). Setiap posisi mencantumkan pengaturan kerja secara jelas (Remote, Hybrid, atau On-Site).'
    },
    {
      q: 'Apakah lokasi tempat tinggal mempengaruhi penawaran kompensasi di 1sLabs?',
      a: 'Tidak. Sesuai Workplace Policy resmi 1sLabs, kompensasi dan skema fee ditentukan oleh kapabilitas teknis, tanggung jawab peran, dan dampak kontribusi Anda, bukan lokasi geografis domisili.'
    },
    {
      q: 'Bagaimana keamanan data pribadi pelamar dijamin oleh 1sLabs?',
      a: 'Seluruh informasi pendaftaran dan dokumen administrasi dikelola secara terenkripsi sesuai Undang-Undang Perlindungan Data Pribadi (UU PDP) dan hanya digunakan untuk keperluan evaluasi rekrutmen serta administrasi ketenagakerjaan internal 1sLabs.'
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300">
      <Helmet>
        <title>Careers &amp; Lowongan Kerja Resmi | 1sLabs Technology Studio</title>
        <meta
          name="description"
          content="Bergabung bersama tim 1sLabs. Temukan peluang karir Remote-First di bidang Software Engineering, Digital Marketing, UI/UX Design, Business Development, dan Cloud Infrastructure."
        />
        <link rel="canonical" href="https://1slabs.my.id/careers" />
      </Helmet>

      <div className="py-4 px-4 sm:px-8">
        <Header />

        <div className="max-w-[1360px] mx-auto pt-8 pb-20 space-y-12">
          {/* 1. HERO SECTION */}
          <section className="rounded-[2rem] overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-indigo-950 text-white p-8 sm:p-14 lg:p-16 shadow-xl relative">
            <div className="max-w-3xl space-y-5">
             

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Bangun Produk Digital &amp; Ekosistem Teknologi Masa Depan Bersama 1sLabs.
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                Kami mencari talenta terbaik di bidang Engineering, Digital Marketing, Sales &amp; Business Development, Product Design, dan Cloud Infrastructure yang menghargai otonomi, kualitas karya, dan kolaborasi modern.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#open-positions"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-zinc-950 hover:bg-zinc-100 text-xs sm:text-sm font-bold transition shadow-md"
                >
                  <Briefcase className="w-4 h-4" />
                  Lihat Lowongan Tersedia ({positions.length})
                </a>
                <Link
                  to="/workplace-policy"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-semibold transition"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Kebijakan Kerja &amp; Budaya Remote
                </Link>
              </div>
            </div>
          </section>

          {/* 2 & 3. WORKING AT 1SLABS & COMPANY CULTURE */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-7 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Budaya Kerja Remote-First &amp; Otonom
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Bekerja dari mana saja dengan jam kerja yang adaptif dan fokus penuh pada kualitas penyelesaian karya (output-driven), bukan sekadar birokrasi jam duduk.
              </p>
            </div>

            <div className="p-7 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Kompensasi Adil &amp; Transparan
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Lokasi tempat tinggal tidak mengurangi nilai kompensasi Anda. Seluruh kesepakatan dituangkan secara resmi dalam Surat Perjanjian Kerja (SPK) &amp; NDA yang jelas.
              </p>
            </div>

            <div className="p-7 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Dampak Nyata &amp; Akselerasi Karir
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Terlibat langsung dalam pengembangan platform cloud hosting, SaaS, AI automation, dan pertumbuhan ratusan klien bisnis di Indonesia maupun mancanegara.
              </p>
            </div>
          </section>

          {/* 4. AVAILABLE POSITIONS */}
          <section id="open-positions" className="scroll-mt-24 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Open Positions
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-1">
                  Posisi &amp; Lowongan Tersedia di 1sLabs
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                  Pilih posisi yang sesuai dengan keahlian Anda untuk melihat rincian tanggung jawab, persyaratan, dan mendaftar.
                </p>
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 w-full md:w-auto">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Cari posisi..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                  />
                </div>

                <select
                  value={selectedDept}
                  onChange={e => setSelectedDept(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium"
                >
                  <option value="all">Semua Departemen</option>
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select
                  value={selectedType}
                  onChange={e => setSelectedType(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium"
                >
                  <option value="all">Semua Tipe Kerja</option>
                  <option value="full_time">Full-Time</option>
                  <option value="part_time">Part-Time</option>
                  <option value="freelance">Freelance</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>

                <select
                  value={selectedArrangement}
                  onChange={e => setSelectedArrangement(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium"
                >
                  <option value="all">Semua Sistem Kerja</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-Site</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-zinc-400">
                <Loader2 className="w-7 h-7 animate-spin mx-auto mb-2 text-zinc-900 dark:text-white" />
                <p className="text-xs font-medium">Memuat daftar lowongan pekerjaan aktif...</p>
              </div>
            ) : filteredPositions.length === 0 ? (
              <div className="p-12 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center text-zinc-400">
                <Briefcase className="w-10 h-10 mx-auto mb-2 text-zinc-300" />
                <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Belum ada lowongan yang sesuai filter</p>
                <p className="text-xs mt-1">Silakan ubah filter pencarian untuk melihat posisi lainnya.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredPositions.map(pos => (
                  <div
                    key={pos.id}
                    className="p-6 sm:p-7 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-700 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          <Building2 className="w-3.5 h-3.5" />
                          {pos.department}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                            {formatEmploymentType(pos.employment_type)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800">
                            {formatArrangement(pos.work_arrangement)}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-white">
                        {pos.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {pos.description || 'Bergabung bersama tim 1sLabs untuk membangun dan mengembangkan solusi teknologi berkualitas tinggi.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          {pos.location || 'Remote / Bandung'}
                        </span>
                        {pos.compensation_info && (
                          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                            <DollarSign className="w-3.5 h-3.5" />
                            {pos.compensation_info}
                          </span>
                        )}
                        {pos.application_deadline && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                            Deadline: {new Date(pos.application_deadline).toLocaleDateString('id-ID')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailPosition(pos)}
                        className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition cursor-pointer"
                      >
                        Lihat Detail Pekerjaan
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApplyForPosition(pos)}
                        className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900 text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                      >
                        Apply for This Position
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 8. PUBLIC JOB APPLICATION FORM */}
          <section ref={formSectionRef} id="apply-form" className="scroll-mt-24">
            <div className="rounded-[2rem] border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 p-6 sm:p-10 lg:p-12 shadow-sm">
              <div className="max-w-3xl mx-auto">
                {submittedApplication ? (
                  <div className="bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-800 rounded-3xl p-8 text-center space-y-4 shadow-sm">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white">
                      Lamaran Anda Berhasil Terkirim!
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
                      Terima kasih, <strong>{submittedApplication.full_name}</strong>. Berkas lamaran Anda untuk posisi{' '}
                      <strong>{submittedApplication.position_name}</strong> telah masuk secara otomatis ke sistem{' '}
                      <strong>1sLabs HR Candidates</strong> dengan status <em>New Application</em>.
                    </p>
                    <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 max-w-md mx-auto text-left space-y-1">
                      <div><strong>Email Terdaftar:</strong> {submittedApplication.email}</div>
                      <div><strong>Posisi Dilamar:</strong> {submittedApplication.position_name}</div>
                      <div><strong>Tahap Selanjutnya:</strong> Tim HR kami akan menghubungi Anda melalui email resmi <code>hr@1slabs.my.id</code> untuk penjadwalan interview.</div>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setSubmittedApplication(null)}
                        className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        Kembali ke Formulir
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitApplication} className="space-y-6">
                    <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Official Job Application Form
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white mt-1">
                        Formulir Pendaftaran Pelamar 1sLabs
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                        Lengkapi data diri, pengalaman, dan portofolio Anda. Data Anda langsung terhubung ke dashboard HR 1sLabs.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Nama Lengkap <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={appForm.full_name}
                          onChange={e => setAppForm({ ...appForm, full_name: e.target.value })}
                          placeholder="Nama lengkap sesuai identitas"
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Posisi yang Dilamar <span className="text-rose-500">*</span>
                        </label>
                        <select
                          required
                          value={appForm.position_id}
                          onChange={e => setAppForm({ ...appForm, position_id: e.target.value })}
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-semibold"
                        >
                          <option value="">-- Pilih Posisi Lowongan --</option>
                          {positions.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.department} - {formatEmploymentType(p.employment_type)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Alamat Email Aktif <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={appForm.email}
                          onChange={e => setAppForm({ ...appForm, email: e.target.value })}
                          placeholder="nama@email.com"
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Nomor Telepon / WhatsApp <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={appForm.phone}
                          onChange={e => setAppForm({ ...appForm, phone: e.target.value })}
                          placeholder="+62 812-xxxx-xxxx"
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Kota Domisili Saat Ini <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={appForm.domicile}
                          onChange={e => setAppForm({ ...appForm, domicile: e.target.value })}
                          placeholder="Contoh: Bandung, Jawa Barat"
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Pendidikan Terakhir
                        </label>
                        <select
                          value={appForm.education}
                          onChange={e => setAppForm({ ...appForm, education: e.target.value })}
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        >
                          <option value="SMA / SMK">SMA / SMK Sederajat</option>
                          <option value="D3">Diploma (D3)</option>
                          <option value="S1 / D4">Sarjana (S1 / D4)</option>
                          <option value="S2">Magister (S2)</option>
                          <option value="Bootcamp / Self-Taught">Bootcamp / Otodidak Profesional</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Keahlian Utama (Skills) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={appForm.skills}
                        onChange={e => setAppForm({ ...appForm, skills: e.target.value })}
                        placeholder="Contoh: Digital Marketing, Copywriting, B2B Lead Generation, SEO, React, Node.js..."
                        className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Ringkasan Pengalaman Kerja / Proyek Relevan <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={appForm.work_experience}
                        onChange={e => setAppForm({ ...appForm, work_experience: e.target.value })}
                        placeholder="Ceritakan pengalaman kerja, organisasi, atau proyek yang pernah Anda tangani..."
                        className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Tautan LinkedIn / Portofolio / GitHub
                        </label>
                        <input
                          type="url"
                          value={appForm.portfolio_url}
                          onChange={e => setAppForm({ ...appForm, portfolio_url: e.target.value })}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                          Unggah File CV / Resume (PDF/DOCX/Gambar) atau Link Drive
                        </label>
                        <div className="flex items-center gap-2">
                          <label className="px-3.5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isUploadingCV ? 'Mengunggah...' : 'Upload File CV'}</span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              onChange={handleCVFileUpload}
                              className="hidden"
                            />
                          </label>
                          <input
                            type="text"
                            value={appForm.resume_url}
                            onChange={e => setAppForm({ ...appForm, resume_url: e.target.value })}
                            placeholder={uploadedCVName || 'Atau tempel link Google Drive CV...'}
                            className="flex-1 text-xs p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                          />
                        </div>
                        {uploadedCVName && (
                          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
                            ✓ Terunggah: {uploadedCVName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Motivation / Cover Letter
                      </label>
                      <textarea
                        rows={3}
                        value={appForm.cover_letter}
                        onChange={e => setAppForm({ ...appForm, cover_letter: e.target.value })}
                        placeholder="Mengapa Anda tertarik bergabung dengan 1sLabs pada posisi ini?"
                        className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                      />
                    </div>

                    {/* Data Privacy Consent */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          checked={appForm.data_consent}
                          onChange={e => setAppForm({ ...appForm, data_consent: e.target.checked })}
                          className="mt-0.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                        />
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          <strong>Persetujuan Pemrosesan Data Pribadi (UU PDP):</strong> Saya menyatakan bahwa seluruh informasi yang saya kirimkan adalah benar, dan saya memberikan persetujuan kepada <strong>1sLabs</strong> untuk memproses data pendaftaran saya guna keperluan seleksi rekrutmen serta korespondensi HR.
                        </span>
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmittingApp}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                      >
                        {isSubmittingApp ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Mengirimkan Berkas Lamaran...
                          </>
                        ) : (
                          <>
                            Kirim Lamaran Sekarang
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* 9. FAQ SECTION */}
          <section className="max-w-4xl mx-auto space-y-5">
            <div className="text-center space-y-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
                Recruitment FAQ
              </span>
              <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                Pertanyaan Umum Seputar Karir di 1sLabs
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-zinc-900 dark:text-white cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 10. CONTACT INFORMATION */}
          <section className="rounded-3xl bg-zinc-900 text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-bold">Butuh Informasi Lebih Lanjut Seputar Rekrutmen?</h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                Hubungi tim People &amp; Talent Acquisition 1sLabs melalui kanal komunikasi resmi kami.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="mailto:hr@1slabs.my.id"
                className="px-4 py-2.5 rounded-xl bg-white text-zinc-900 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                hr@1slabs.my.id
              </a>
              <a
                href="https://wa.me/6285156296580"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                +62 851-5629-6580
              </a>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="max-w-[1400px] mx-auto rounded-[2rem] overflow-hidden shadow-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <Footer />
        </div>
      </div>

      {/* =====================================================================
          JOB DETAILS MODAL (5, 6, 7: Job Details, Requirements, Responsibilities)
          ===================================================================== */}
      {detailPosition && (
        <div className="fixed inset-0 z-50 bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-4 bg-zinc-50 dark:bg-zinc-800/50">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                  <span>{detailPosition.department}</span>
                  <span>&bull;</span>
                  <span>{formatEmploymentType(detailPosition.employment_type)}</span>
                  <span>&bull;</span>
                  <span>{formatArrangement(detailPosition.work_arrangement)}</span>
                </div>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                  {detailPosition.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Lokasi: {detailPosition.location || 'Remote / Bandung'}
                </p>
              </div>
              <button
                onClick={() => setDetailPosition(null)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 flex-1">
              {detailPosition.description && (
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-1.5">Deskripsi Peran</h4>
                  <p className="leading-relaxed">{detailPosition.description}</p>
                </div>
              )}

              {detailPosition.responsibilities && (
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-1.5">Tanggung Jawab Pekerjaan (Responsibilities)</h4>
                  <ul className="list-disc list-inside space-y-1.5">
                    {splitBullets(detailPosition.responsibilities).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {detailPosition.requirements && (
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-1.5">Kualifikasi &amp; Persyaratan (Requirements)</h4>
                  <ul className="list-disc list-inside space-y-1.5">
                    {splitBullets(detailPosition.requirements).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {detailPosition.benefits && (
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-1.5">Benefits &amp; Fasilitas</h4>
                  <ul className="list-disc list-inside space-y-1.5">
                    {splitBullets(detailPosition.benefits).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDetailPosition(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleApplyForPosition(detailPosition)}
                className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Apply for This Position
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareersPage;

