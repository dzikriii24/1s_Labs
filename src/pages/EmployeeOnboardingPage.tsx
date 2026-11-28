import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Sparkles,
  User,
  Briefcase,
  CreditCard,
  FileText,
  FileSignature,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Save,
  Download,
  Lock,
  Upload,
  Building2,
  Clock,
  Award
} from 'lucide-react';
import { api, HRContract } from '../services/api';
import { SignaturePad } from '../components/ui/SignaturePad';
import { downloadContractAsPdf } from '../utils/pdfExporter';
import notify from '../lib/notify';

const ONBOARDING_STEPS = [
  { num: 1, title: 'Welcome', icon: Sparkles },
  { num: 2, title: 'Personal Info', icon: User },
  { num: 3, title: 'Employment Info', icon: Briefcase },
  { num: 4, title: 'Banking Info', icon: CreditCard },
  { num: 5, title: 'Document Review', icon: FileText },
  { num: 6, title: 'NDA & SPK Signing', icon: FileSignature },
  { num: 7, title: 'Final Verification', icon: ShieldCheck },
  { num: 8, title: 'Completed', icon: Award }
];

export const EmployeeOnboardingPage: React.FC = () => {
  const { token = '' } = useParams<{ token: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [portalData, setPortalData] = useState<any>(null);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isSaving, setIsSaving] = useState(false);

  // Step 2: Personal Information Form
  const [personalForm, setPersonalForm] = useState({
    full_name_ktp: '',
    nik: '',
    address_ktp: '',
    phone: '',
    personal_email: '',
    ktp_file_url: '',
    data_processing_consent: true
  });
  const [hasExistingNik, setHasExistingNik] = useState(false);
  const [nikMaskedDisplay, setNikMaskedDisplay] = useState('');

  // Step 3: Employment Info Confirmation & Start Date Preference
  const [preferredStartDate, setPreferredStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [empCorrectionNotes, setEmpCorrectionNotes] = useState('');
  const [showCorrectionBox, setShowCorrectionBox] = useState(false);

  // Step 4: Banking Info Form
  const [bankForm, setBankForm] = useState({
    bank_name: 'BCA',
    account_number: '',
    account_holder_name: ''
  });
  const [hasExistingAccount, setHasExistingAccount] = useState(false);
  const [accountMaskedDisplay, setAccountMaskedDisplay] = useState('');

  // Step 5 & 6: Documents & Digital Signatures
  const [activeDocTab, setActiveDocTab] = useState<'NDA' | 'SPK'>('NDA');
  const [signingDocType, setSigningDocType] = useState<'NDA' | 'SPK'>('NDA');
  const [signerNameInput, setSignerNameInput] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [signConsentAccepted, setSignConsentAccepted] = useState(false);
  const [isSigningDoc, setIsSigningDoc] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Dynamic time-based greeting
  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) return 'Selamat Pagi';
    if (hour >= 11 && hour < 15) return 'Selamat Siang';
    if (hour >= 15 && hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const loadOnboardingPortal = async (preserveStep = false) => {
    if (!token) {
      setErrorMsg('Token akses onboarding tidak ditemukan.');
      setIsLoading(false);
      return;
    }

    if (!preserveStep) setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.hr.getPublicOnboarding(token);
      if (res.success) {
        setPortalData(res);
        if (!preserveStep) {
          const stepFromServer = res.onboarding?.current_step || 1;
          setActiveStep(stepFromServer);
        }

        // Populate Personal Info
        const pi = res.personal_info;
        const cand = res.candidate;
        setPersonalForm({
          full_name_ktp: pi?.full_name_ktp || cand?.full_name || '',
          nik: '',
          address_ktp: pi?.address_ktp || '',
          phone: pi?.phone || cand?.phone || '',
          personal_email: pi?.personal_email || cand?.email || '',
          ktp_file_url: pi?.ktp_file_url || '',
          data_processing_consent: pi ? Boolean(pi.data_processing_consent) : true
        });
        setHasExistingNik(Boolean(pi?.has_nik));
        setNikMaskedDisplay(pi?.nik_masked || '');
        setSignerNameInput(pi?.full_name_ktp || cand?.full_name || '');

        // Populate Employment Start Date & Correction Notes
        if (res.employment_info?.start_date) {
          setPreferredStartDate(String(res.employment_info.start_date).slice(0, 10));
        }
        if (res.employment_info?.candidate_correction_notes) {
          setEmpCorrectionNotes(res.employment_info.candidate_correction_notes);
        }

        // Populate Bank Info
        const bi = res.bank_info;
        setBankForm({
          bank_name: bi?.bank_name || 'BCA',
          account_number: '',
          account_holder_name: bi?.account_holder_name || pi?.full_name_ktp || cand?.full_name || ''
        });
        setHasExistingAccount(Boolean(bi?.has_account_number));
        setAccountMaskedDisplay(bi?.account_number_masked || '');

        // Preselect unsigned doc in Step 6
        if (res.contracts?.NDA?.candidate_signed_at && !res.contracts?.SPK?.candidate_signed_at) {
          setSigningDocType('SPK');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Tautan onboarding tidak valid atau sudah tidak berlaku.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOnboardingPortal();
  }, [token]);

  const handleSaveStep = async (stepNumber: number, advanceToNext = true) => {
    setIsSaving(true);
    try {
      let stepPayload: any = {};
      if (stepNumber === 2) {
        stepPayload = {
          ...personalForm,
          nik: personalForm.nik.trim() ? personalForm.nik.trim() : undefined
        };
      } else if (stepNumber === 3) {
        if (!preferredStartDate) {
          notify.error('Harap pilih rencana tanggal mulai bekerja Anda.');
          setIsSaving(false);
          return;
        }
        stepPayload = {
          is_confirmed_by_candidate: true,
          start_date: preferredStartDate,
          candidate_correction_notes: empCorrectionNotes.trim() || undefined
        };
      } else if (stepNumber === 4) {
        stepPayload = {
          ...bankForm,
          account_number: bankForm.account_number.trim() ? bankForm.account_number.trim() : undefined
        };
      }

      const res = await api.hr.savePublicOnboardingStep(token, {
        step: stepNumber,
        data: stepPayload
      });

      if (res.success) {
        notify.success(advanceToNext ? 'Data tersimpan! Melanjutkan ke tahap berikutnya.' : 'Progress berhasil disimpan!');
        await loadOnboardingPortal(true);
        if (advanceToNext) {
          setActiveStep(Math.min(8, stepNumber + 1));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan data.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadSupportingDoc = async (e: React.ChangeEvent<HTMLInputElement>, category = 'ktp') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingDoc(true);
    try {
      const res = await api.hr.uploadPublicOnboardingDoc(token, file, category, file.name);
      if (res.success) {
        notify.success('Dokumen berhasil diunggah!');
        if (category === 'ktp') {
          setPersonalForm(prev => ({ ...prev, ktp_file_url: res.document.file_url }));
        }
        await loadOnboardingPortal(true);
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengunggah dokumen.');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleSignDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signerNameInput.trim()) {
      notify.error('Harap isi nama lengkap Anda sebagai konfirmasi tanda tangan.');
      return;
    }
    if (!signatureDataUrl) {
      notify.error('Harap gambar tanda tangan Anda pada signature pad terlebih dahulu.');
      return;
    }
    if (!signConsentAccepted) {
      notify.error('Harap centang pernyataan persetujuan elektronik.');
      return;
    }

    setIsSigningDoc(true);
    try {
      const res = await api.hr.signPublicOnboardingDocument(token, {
        doc_type: signingDocType,
        signer_name: signerNameInput.trim(),
        signature_image_data: signatureDataUrl,
        consent_accepted: signConsentAccepted
      });

      if (res.success) {
        notify.success(res.message);
        setSignatureDataUrl(null);
        setSignConsentAccepted(false);
        await loadOnboardingPortal(true);

        if (signingDocType === 'NDA' && !res.contracts?.SPK?.candidate_signed_at) {
          setSigningDocType('SPK');
          setSignatureDataUrl(null);
          setSignConsentAccepted(false);
        }
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan tanda tangan.');
    } finally {
      setIsSigningDoc(false);
    }
  };

  const handleFinalSubmitToHR = async () => {
    setIsSaving(true);
    try {
      const res = await api.hr.submitPublicOnboardingFinal(token);
      if (res.success) {
        notify.success(res.message);
        await loadOnboardingPortal(true);
        setActiveStep(7);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengirim verifikasi akhir.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatEmpType = (type?: string) => {
    const map: Record<string, string> = {
      full_time: 'Full-Time',
      part_time: 'Part-Time',
      freelance: 'Freelance',
      contract: 'Contract',
      internship: 'Internship'
    };
    return map[type || 'freelance'] || type || 'Freelance';
  };

  const formatWorkArr = (arr?: string) => {
    const map: Record<string, string> = {
      remote: 'Remote',
      hybrid: 'Hybrid',
      onsite: 'On-Site'
    };
    return map[arr || 'remote'] || arr || 'Remote';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900 mb-3" />
        <p className="text-sm font-semibold text-zinc-600">Memverifikasi akses portal onboarding personal Anda...</p>
      </div>
    );
  }

  if (errorMsg || !portalData) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-zinc-200 rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-zinc-900">Akses Onboarding Tidak Tersedia</h1>
          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{errorMsg}</p>
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 text-left">
            Hubungi tim People &amp; HR 1s Labs di <a href="mailto:hr@1slabs.my.id" className="font-bold text-zinc-900 underline">hr@1slabs.my.id</a> jika Anda memerlukan pembaruan tautan onboarding.
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
          >
            Kembali ke Beranda 1s Labs
          </Link>
        </div>
      </div>
    );
  }

  const { candidate, onboarding, employment_info, contracts, employee_record } = portalData;
  const ndaContract: HRContract | undefined = contracts?.NDA;
  const spkContract: HRContract | undefined = contracts?.SPK;
  const bothCandidateSigned = Boolean(ndaContract?.candidate_signed_at && spkContract?.candidate_signed_at);
  const isActivated = Boolean(
    employee_record ||
      onboarding?.employee_activation_status === 'active' ||
      onboarding?.hr_verification_status === 'approved'
  );
  const completionPct = isActivated ? 100 : (onboarding?.completion_percentage || 10);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col justify-between font-sans">
      <Helmet>
        <title>Employee Onboarding Portal – {candidate.full_name} | 1s Labs</title>
      </Helmet>

      {/* Top Brand Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="https://r0.image2url.com/images/1757349056783-832654d1-b551-403e-9291-8aff487b3668.png"
              alt="1s Labs"
              className="h-8 w-auto object-contain"
            />
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 text-white uppercase tracking-wider">
              Employee Onboarding
            </span>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <div className="hidden sm:block text-right">
              <div className="font-bold text-zinc-900">{candidate.full_name}</div>
              <div className="text-[11px] text-zinc-500">{candidate.position_name}</div>
            </div>
            <div className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs">
              {completionPct}% Selesai
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Revision Alert Banner if HR requested revision */}
        {onboarding?.hr_verification_status === 'revision_requested' && onboarding?.hr_revision_notes && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Permintaan Revisi Data dari Tim HR 1s Labs</span>
            </div>
            <p className="text-xs leading-relaxed">
              {onboarding.hr_revision_notes}
            </p>
            <p className="text-[11px] text-amber-800">
              Silakan periksa kembali langkah terkait di bawah ini, simpan perubahan, dan kirimkan ulang untuk verifikasi HR.
            </p>
          </div>
        )}

        {/* 8-Step Horizontal Stepper */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-2xs overflow-x-auto">
          <div className="flex items-center justify-between min-w-[740px] gap-1">
            {ONBOARDING_STEPS.map((st, idx) => {
              const Icon = st.icon;
              const isCurrent = activeStep === st.num;
              const isLockedStep8 = st.num === 8 && !isActivated;
              const isCompleted =
                (st.num < 8 && ((onboarding?.current_step || 1) > st.num || activeStep > st.num)) ||
                (st.num === 8 && isActivated);
              return (
                <React.Fragment key={st.num}>
                  <button
                    type="button"
                    disabled={isLockedStep8}
                    title={isLockedStep8 ? 'Menunggu tanda tangan Project Manager & verifikasi akhir Tim HR (90% → 100%)' : st.title}
                    onClick={() => {
                      if (!isLockedStep8) setActiveStep(st.num);
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isLockedStep8
                        ? 'text-zinc-300 bg-zinc-50 cursor-not-allowed opacity-70'
                        : isCurrent
                        ? 'bg-zinc-900 text-white shadow-xs cursor-pointer'
                        : isCompleted
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-pointer'
                        : 'text-zinc-500 hover:bg-zinc-100 cursor-pointer'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isCurrent
                          ? 'bg-white text-zinc-900'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-200 text-zinc-600'
                      }`}
                    >
                      {isCompleted && !isCurrent ? '✓' : st.num}
                    </span>
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{st.title}</span>
                  </button>
                  {idx < ONBOARDING_STEPS.length - 1 && (
                    <div className="h-px flex-1 bg-zinc-200 min-w-[10px]" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* =================================================================
            STEP 1: PERSONALIZED WELCOME BANNER
            ================================================================= */}
        {activeStep === 1 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-indigo-950 text-white p-8 sm:p-12 shadow-xl space-y-6 relative overflow-hidden">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Official Selection &amp; Onboarding Invitation</span>
              </div>

              <div className="space-y-3 max-w-2xl">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  {getTimeGreeting()}, {candidate.full_name}!
                </h1>
                <div className="text-lg sm:text-xl font-bold text-emerald-400">
                  Selamat!
                </div>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  Kami dengan senang hati menginformasikan bahwa Anda telah berhasil melewati tahap seleksi dan interview.
                </p>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  Kami mengundang Anda untuk melanjutkan proses bergabung bersama <strong>1s Labs</strong>. Selamat datang di keluarga 1s Labs.
                </p>
              </div>

              {/* Dynamic Initial Job Assignment Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <span className="text-[11px] text-zinc-400 uppercase font-mono block">Position</span>
                  <strong className="text-sm text-white mt-0.5 block">{candidate.position_name}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <span className="text-[11px] text-zinc-400 uppercase font-mono block">Department</span>
                  <strong className="text-sm text-white mt-0.5 block">{candidate.department}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <span className="text-[11px] text-zinc-400 uppercase font-mono block">Employment Type</span>
                  <strong className="text-sm text-emerald-300 mt-0.5 block">{formatEmpType(candidate.employment_type)}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <span className="text-[11px] text-zinc-400 uppercase font-mono block">Work Arrangement</span>
                  <strong className="text-sm text-sky-300 mt-0.5 block">{formatWorkArr(candidate.work_arrangement)}</strong>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
                <p className="text-xs text-zinc-400">
                  Seluruh data Anda dapat disimpan secara bertahap. Silakan klik tombol di samping untuk memulai.
                </p>
                <button
                  type="button"
                  onClick={() => handleSaveStep(1, true)}
                  disabled={isSaving}
                  className="px-6 py-3 rounded-2xl bg-white text-zinc-950 hover:bg-zinc-100 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md transition cursor-pointer"
                >
                  Mulai Pengisian Administrasi
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 2: PERSONAL INFORMATION (WITH AES-256 ENCRYPTION & UU PDP)
            ================================================================= */}
        {activeStep === 2 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 2 of 8</span>
                <h2 className="text-xl font-bold text-zinc-900">Informasi Identitas Pribadi (Personal Information)</h2>
                <p className="text-xs text-zinc-500">
                  Data ini digunakan secara resmi untuk pencantuman identitas Pihak Kedua pada dokumen NDA dan Surat Perjanjian Kerja (SPK).
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold shrink-0">
                <Lock className="w-3.5 h-3.5" />
                AES-256 Encrypted
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Nama Lengkap Sesuai Identitas (KTP) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={personalForm.full_name_ktp}
                  onChange={e => setPersonalForm({ ...personalForm, full_name_ktp: e.target.value })}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Nomor Induk Kependudukan (NIK - 16 Digit) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={16}
                  value={personalForm.nik}
                  onChange={e => setPersonalForm({ ...personalForm, nik: e.target.value.replace(/\D/g, '') })}
                  placeholder={hasExistingNik ? `Tersimpan Aman: ${nikMaskedDisplay} (Kosongkan jika tidak diubah)` : 'Masukkan 16 digit NIK KTP Anda'}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white font-mono"
                />
                {hasExistingNik && (
                  <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
                    ✓ NIK telah tersimpan terenkripsi ({nikMaskedDisplay}). Isi kembali hanya jika ingin memperbarui NIK.
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Alamat Lengkap Sesuai Identitas (KTP) <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={personalForm.address_ktp}
                onChange={e => setPersonalForm({ ...personalForm, address_ktp: e.target.value })}
                placeholder="Jalan, Nomor Rumah, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten, Provinsi"
                className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Nomor Telepon / WhatsApp Aktif <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={personalForm.phone}
                  onChange={e => setPersonalForm({ ...personalForm, phone: e.target.value })}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Email Pribadi Aktif <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={personalForm.personal_email}
                  onChange={e => setPersonalForm({ ...personalForm, personal_email: e.target.value })}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white"
                />
              </div>
            </div>

            {/* Privacy Consent Box */}
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={personalForm.data_processing_consent}
                  onChange={e => setPersonalForm({ ...personalForm, data_processing_consent: e.target.checked })}
                  className="mt-0.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                />
                <span className="text-xs text-zinc-600 leading-relaxed">
                  <strong>Persetujuan Pemrosesan &amp; Perlindungan Data Pribadi:</strong> Saya menyetujui bahwa data NIK dan identitas pribadi saya disimpan secara terenkripsi oleh 1s Labs semata-mata untuk pembuatan dokumen legal ketenagakerjaan (NDA &amp; SPK) serta administrasi internal perusahaan sesuai ketentuan UU PDP.
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveStep(2, false)}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Progress
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveStep(2, true)}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Simpan &amp; Lanjutkan
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 3: EMPLOYMENT INFORMATION (READ-ONLY FROM HR + CORRECTION)
            ================================================================= */}
        {activeStep === 3 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 3 of 8</span>
              <h2 className="text-xl font-bold text-zinc-900">Informasi Pekerjaan &amp; Penugasan (Employment Information)</h2>
              <p className="text-xs text-zinc-500">
                Rincian di bawah ini telah dikonfigurasi oleh HR &amp; Project Manager 1s Labs (Read-Only). Mohon periksa kesesuaiannya sebelum pembuatan kontrak SPK.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Employee ID (Preview)</span>
                <strong className="text-sm font-mono text-zinc-900 mt-0.5 block">{employment_info?.employee_code || '-'}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Job Title / Posisi</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{employment_info?.job_title || candidate.position_name}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Department</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{employment_info?.department || candidate.department}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Employment Type</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{formatEmpType(employment_info?.employment_type)}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Work Arrangement</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{formatWorkArr(employment_info?.work_arrangement)}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200">
                <label htmlFor="preferred-start-date" className="text-indigo-700 font-bold block text-[11px] mb-1">
                  Rencana Mulai Bekerja (Ingin Mulai Kapan?) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="preferred-start-date"
                  type="date"
                  required
                  value={preferredStartDate}
                  onChange={e => setPreferredStartDate(e.target.value)}
                  className="w-full text-xs sm:text-sm font-bold text-zinc-900 p-2 rounded-xl border border-indigo-200 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                <span className="text-[10px] text-indigo-700 mt-1 block">
                  Tanggal ini akan otomatis tercantum pada Pasal 6 Surat Perjanjian Kerja (SPK).
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Supervisor / Project Manager</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{employment_info?.supervisor_name || 'Dzikri Rabbani'}</strong>
                <span className="text-[10px] text-zinc-500">{employment_info?.supervisor_title || 'Project Manager – 1s Labs'}</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-emerald-700 font-semibold block text-[11px]">Compensation / Fee</span>
                <strong className="text-sm text-emerald-950 mt-0.5 block">{employment_info?.compensation_amount || 'Sesuai Offering HR'}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <span className="text-zinc-400 block text-[11px]">Payment Schedule &amp; Duration</span>
                <strong className="text-sm text-zinc-900 mt-0.5 block">{employment_info?.contract_duration || '6 Bulan'}</strong>
                <span className="text-[10px] text-zinc-500">{employment_info?.payment_schedule || 'Bulanan'}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 text-xs space-y-2">
              <div className="font-bold text-zinc-900">Ruang Lingkup Pekerjaan (Job Description):</div>
              <p className="text-zinc-600 whitespace-pre-line leading-relaxed">
                {employment_info?.job_description || 'Melaksanakan tugas dan tanggung jawab sesuai posisi di 1s Labs.'}
              </p>
            </div>

            {/* Option to request correction to HR */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowCorrectionBox(!showCorrectionBox)}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {showCorrectionBox ? 'Sembunyikan Form Koreksi' : 'Terdapat ketidaksesuaian informasi pekerjaan? Ajukan catatan koreksi ke HR'}
              </button>

              {showCorrectionBox && (
                <div className="mt-3 space-y-2">
                  <textarea
                    rows={2}
                    value={empCorrectionNotes}
                    onChange={e => setEmpCorrectionNotes(e.target.value)}
                    placeholder="Tuliskan bagian yang perlu disesuaikan oleh HR (misal: tanggal mulai atau rincian kontrak)..."
                    className="w-full text-xs p-3 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>

              <button
                type="button"
                onClick={() => handleSaveStep(3, true)}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Konfirmasi &amp; Lanjutkan
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 4: BANKING INFORMATION (ENCRYPTED ACCOUNT NUMBER)
            ================================================================= */}
        {activeStep === 4 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 4 of 8</span>
                <h2 className="text-xl font-bold text-zinc-900">Informasi Rekening Bank (Banking Information)</h2>
                <p className="text-xs text-zinc-500">
                  Digunakan untuk administrasi pencairan kompensasi, gaji, atau fee proyek pekerja dan dicantumkan pada Pasal 8 SPK.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold shrink-0">
                <Lock className="w-3.5 h-3.5" />
                Nomor Rekening Terenkripsi
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Nama Bank / E-Wallet Resmi <span className="text-rose-500">*</span>
                </label>
                <select
                  value={bankForm.bank_name}
                  onChange={e => setBankForm({ ...bankForm, bank_name: e.target.value })}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white font-semibold"
                >
                  <option value="BCA">Bank Central Asia (BCA)</option>
                  <option value="Bank Mandiri">Bank Mandiri</option>
                  <option value="BNI">Bank Negara Indonesia (BNI)</option>
                  <option value="BRI">Bank Rakyat Indonesia (BRI)</option>
                  <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                  <option value="CIMB Niaga">CIMB Niaga</option>
                  <option value="Bank Jago">Bank Jago</option>
                  <option value="SeaBank">SeaBank</option>
                  <option value="Jenius / BTPN">Jenius / Bank SMBC Indonesia</option>
                  <option value="Permata Bank">Permata Bank</option>
                  <option value="Bank Lainnya">Bank Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Nomor Rekening <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={bankForm.account_number}
                  onChange={e => setBankForm({ ...bankForm, account_number: e.target.value.replace(/[^\d-]/g, '') })}
                  placeholder={hasExistingAccount ? `Tersimpan: ${accountMaskedDisplay} (Kosongkan jika tidak diubah)` : 'Masukkan nomor rekening aktif Anda'}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white font-mono"
                />
                {hasExistingAccount && (
                  <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
                    ✓ Nomor rekening tersimpan aman ({accountMaskedDisplay}).
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Nama Pemilik Rekening (Sesuai Buku Tabungan) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={bankForm.account_holder_name}
                onChange={e => setBankForm({ ...bankForm, account_holder_name: e.target.value })}
                className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white"
              />
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveStep(4, false)}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Progress
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveStep(4, true)}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Simpan &amp; Review Dokumen Kontrak
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 5: DYNAMIC DOCUMENT REVIEW (NDA & SPK PREVIEW + PDF DOWNLOAD)
            ================================================================= */}
        {activeStep === 5 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 5 of 8</span>
                <h2 className="text-xl font-bold text-zinc-900">Peninjauan Dokumen Kontrak (NDA &amp; SPK Preview)</h2>
                <p className="text-xs text-zinc-500">
                  Dokumen di bawah ini di-generate secara otomatis berdasarkan data identitas dan konfigurasi pekerjaan Anda. Silakan baca secara menyeluruh sebelum lanjut ke tahap tanda tangan.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveDocTab('NDA')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeDocTab === 'NDA'
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  1. Preview NDA
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDocTab('SPK')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeDocTab === 'SPK'
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  2. Preview SPK
                </button>
              </div>
            </div>

            {/* Active Document Toolbar */}
            {(() => {
              const currentDoc = activeDocTab === 'NDA' ? ndaContract : spkContract;
              if (!currentDoc) return null;
              return (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src="https://r0.image2url.com/images/1757349056783-832654d1-b551-403e-9291-8aff487b3668.png"
                        alt="1s Labs"
                        className="h-5 w-auto object-contain"
                      />
                      <span className="font-mono font-bold text-zinc-900">{currentDoc.document_number}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold capitalize">
                        Status: {currentDoc.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => downloadContractAsPdf(currentDoc.rendered_html, currentDoc.document_number, currentDoc.doc_type)}
                      className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF ({currentDoc.doc_type})
                    </button>
                  </div>

                  {/* Rendered Document Viewer */}
                  <div className="p-3 sm:p-6 rounded-2xl bg-zinc-100 border border-zinc-200 max-h-[540px] overflow-y-auto">
                    <div dangerouslySetInnerHTML={{ __html: currentDoc.rendered_html }} />
                  </div>
                </div>
              );
            })()}

            {/* Optional Supporting Documents Upload (KTP / NPWP) */}
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-zinc-900">Dokumen Pendukung Administrasi (Opsional)</div>
                <p className="text-zinc-500">Anda dapat mengunggah foto/scan KTP atau NPWP untuk mempercepat verifikasi HR.</p>
                {portalData.documents && portalData.documents.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {portalData.documents.map((d: any) => (
                      <a
                        key={d.id}
                        href={d.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold"
                      >
                        ✓ {d.doc_title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <label className="px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingDoc ? 'Mengunggah...' : 'Unggah Dokumen Pendukung'}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  onChange={e => handleUploadSupportingDoc(e, 'identitas')}
                  className="hidden"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>

              <button
                type="button"
                onClick={() => handleSaveStep(5, true)}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Setuju Isi Dokumen &amp; Lanjut Tanda Tangan
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 6: NDA & SPK DIGITAL SIGNATURE PAD
            ================================================================= */}
        {activeStep === 6 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 6 of 8</span>
              <h2 className="text-xl font-bold text-zinc-900">Tanda Tangan Elektronik Dokumen (NDA &amp; SPK Signing)</h2>
              <p className="text-xs text-zinc-500">
                Silakan tandatangani kedua dokumen resmi di bawah ini menggunakan mouse atau layar sentuh (touchscreen).
              </p>
            </div>

            {/* Document Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['NDA', 'SPK'] as const).map(docKey => {
                const c = docKey === 'NDA' ? ndaContract : spkContract;
                const isSigned = Boolean(c?.candidate_signed_at);
                const isSelected = signingDocType === docKey;
                return (
                  <button
                    key={docKey}
                    type="button"
                    onClick={() => {
                      setSigningDocType(docKey);
                      setSignatureDataUrl(null);
                      setSignConsentAccepted(false);
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                        : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">
                        {docKey === 'NDA' ? '1. Non-Disclosure Agreement (NDA)' : '2. Surat Perjanjian Kerja (SPK)'}
                      </div>
                      <div className={`text-[11px] font-mono mt-0.5 ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {c?.document_number || '-'}
                      </div>
                    </div>
                    {isSigned ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                        ✓ Sudah Ditandatangani
                      </span>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${isSelected ? 'bg-amber-400 text-zinc-950' : 'bg-amber-100 text-amber-800'}`}>
                        Belum Ditandatangani
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Document Mini Preview & Signature Pad */}
            {(() => {
              const targetContract = signingDocType === 'NDA' ? ndaContract : spkContract;
              if (!targetContract) return null;
              return (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-zinc-100 border border-zinc-200 max-h-72 overflow-y-auto">
                    <div dangerouslySetInnerHTML={{ __html: targetContract.rendered_html }} />
                  </div>

                  <form onSubmit={handleSignDocument} className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/60 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-zinc-900">
                        Panel Tanda Tangan Kandidat – {signingDocType} ({targetContract.document_number})
                      </h4>
                      {targetContract.candidate_signed_at && (
                        <span className="text-xs font-bold text-emerald-700">
                          ✓ Tercatat pada {new Date(targetContract.candidate_signed_at).toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Nama Lengkap Penanda Tangan (Konfirmasi Identitas) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={signerNameInput}
                        onChange={e => setSignerNameInput(e.target.value)}
                        className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white font-semibold"
                      />
                    </div>

                    <SignaturePad
                      key={`sig-pad-${signingDocType}`}
                      onChange={setSignatureDataUrl}
                      label={`Gambar Tanda Tangan Anda untuk Dokumen ${signingDocType}`}
                    />

                    <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-white border border-zinc-200">
                      <input
                        type="checkbox"
                        checked={signConsentAccepted}
                        onChange={e => setSignConsentAccepted(e.target.checked)}
                        className="mt-0.5 rounded border-zinc-300 text-zinc-900"
                      />
                      <span className="text-xs text-zinc-600 leading-relaxed">
                        Saya menyatakan telah membaca seluruh klausul dokumen <strong>{targetContract.document_number}</strong>, memahami hak serta kewajiban di dalamnya, dan menandatanganinya secara elektronik tanpa paksaan.
                      </span>
                    </label>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSigningDoc || !signatureDataUrl || !signConsentAccepted}
                        className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-bold cursor-pointer"
                      >
                        {isSigningDoc
                          ? 'Menyimpan Tanda Tangan...'
                          : targetContract.candidate_signed_at
                          ? `Perbarui Tanda Tangan ${signingDocType}`
                          : `Simpan Tanda Tangan ${signingDocType}`}
                      </button>
                    </div>
                  </form>
                </div>
              );
            })()}

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(5)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali ke Preview
              </button>

              <button
                type="button"
                disabled={!bothCandidateSigned || isSaving}
                onClick={handleFinalSubmitToHR}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                {bothCandidateSigned ? 'Selesaikan & Kirim ke Verifikasi HR' : 'Tandatangani NDA & SPK Terlebih Dahulu'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 7: FINAL VERIFICATION STATUS
            ================================================================= */}
        {activeStep === 7 && (
          <div className="bg-white border border-zinc-200 rounded-3xl p-8 sm:p-10 shadow-xs text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Status: {isActivated ? 'Telah Diverifikasi & Disetujui (100%)' : `Menunggu Verifikasi HR & Tanda Tangan Project Manager (${completionPct}%)`}
              </span>
              <h2 className="text-2xl font-extrabold text-zinc-900">
                Berkas Administrasi &amp; Tanda Tangan Anda Telah Diterima!
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Terima kasih, <strong>{candidate.full_name}</strong>. Seluruh informasi administrasi serta tanda tangan elektronik Anda pada dokumen NDA dan SPK telah tersimpan dengan aman. Saat ini tim HR dan Project Manager (<strong>Dzikri Rabbani</strong>) sedang melakukan pemeriksaan akhir serta pengesahan dokumen. Status akan otomatis berubah menjadi <strong>100% &amp; Active Employee</strong> setelah verifikasi HR disetujui.
              </p>
            </div>

            {/* Downloadable Signed Documents Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
              {[ndaContract, spkContract].filter(Boolean).map(c => (
                <div key={c!.id} className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-zinc-900">{c!.doc_type} Document</div>
                    <div className="text-[11px] font-mono text-zinc-500">{c!.document_number}</div>
                    <div className="text-[10px] text-emerald-700 font-semibold mt-1">
                      {c!.pm_signed_at ? '✓ Fully Signed (Kandidat & PM)' : '✓ Ditandatangani Kandidat'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadContractAsPdf(c!.rendered_html, c!.document_number, c!.doc_type)}
                    className="px-3 py-2 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>
              ))}
            </div>

            {employee_record && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(8)}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  Lihat Kartu Aktivasi Pekerja Resmi Anda
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            STEP 8: COMPLETED & OFFICIAL EMPLOYEE ACTIVATION
            ================================================================= */}
        {activeStep === 8 && !isActivated && (
          <div className="bg-white border border-amber-200 rounded-3xl p-8 sm:p-12 shadow-sm text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                Progress {completionPct}% &bull; Menunggu Pengesahan HR &amp; Project Manager
              </span>
              <h2 className="text-2xl font-extrabold text-zinc-900">
                Aktivasi Pekerja Belum Selesai
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Berkas Anda sudah masuk ke tahap verifikasi akhir ({completionPct}%). Tahap <strong>100% Active Employee</strong> akan terbuka otomatis setelah Project Manager menandatangani kontrak dan Tim HR menyetujui aktivasi akun pekerja Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveStep(7)}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Final Verification
            </button>
          </div>
        )}

        {activeStep === 8 && isActivated && (
          <div className="bg-white border border-emerald-200 rounded-3xl p-8 sm:p-12 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Award className="w-9 h-9" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                Active Employee &bull; Onboarding Completed 100%
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900">
                Selamat Bergabung Secara Resmi di 1s Labs!
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Seluruh proses onboarding, verifikasi dokumen HR, serta pengesahan tanda tangan oleh Project Manager 1s Labs telah selesai.
              </p>
            </div>

            {employee_record && (
              <div className="max-w-lg mx-auto p-6 rounded-2xl bg-zinc-900 text-white text-left space-y-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-zinc-400 block">Official 1s Labs Employee Card</span>
                    <div className="text-lg font-extrabold">{employee_record.full_name}</div>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-emerald-500 text-white font-mono text-xs font-bold">
                    {employee_record.employee_id}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-400 block">Posisi</span>
                    <strong>{employee_record.position_title}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Departemen</span>
                    <strong>{employee_record.department_name}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Mulai Aktif</span>
                    <strong>{new Date(employee_record.start_date).toLocaleDateString('id-ID')}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Status</span>
                    <strong className="text-emerald-400 uppercase">{employee_record.employment_status}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Final Fully Signed PDF Downloads */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {ndaContract && (
                <button
                  type="button"
                  onClick={() => downloadContractAsPdf(ndaContract.rendered_html, ndaContract.document_number, 'NDA')}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Final NDA (PDF)
                </button>
              )}
              {spkContract && (
                <button
                  type="button"
                  onClick={() => downloadContractAsPdf(spkContract.rendered_html, spkContract.document_number, 'SPK')}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Final SPK (PDF)
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white py-5 mt-12 text-center text-xs text-zinc-400">
        <p>&copy; {new Date().getFullYear()} 1s Labs Technology Studio &bull; Encrypted Employee Onboarding &amp; Legal Contract System.</p>
      </footer>
    </div>
  );
};

export default EmployeeOnboardingPage;

