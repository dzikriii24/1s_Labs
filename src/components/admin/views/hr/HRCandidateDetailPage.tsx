import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  FileText,
  ExternalLink,
  Link2,
  Copy,
  RefreshCw,
  Ban,
  Send,
  Lock,
  FileSignature,
  PenTool,
  Download,
  Edit2,
  Trash2,
  MessageSquare,
  Calendar,
  MapPin,
  UserCheck,
  X
} from 'lucide-react';
import Swal from 'sweetalert2';
import {
  api,
  HRCandidate,
  HRDepartment,
  HRPromotedStatus,
  HRCandidateActivity,
  HREmailLog,
  HREmailReply,
  HRInterview,
  HRContract
} from '../../../../services/api';
import { SignaturePad } from '../../../ui/SignaturePad';
import { downloadContractAsPdf } from '../../../../utils/pdfExporter';
import notify from '../../../../lib/notify';
import {
  ELIGIBLE_ONBOARDING_STATUSES,
  getEmailStatusBadge,
  getRecruitmentBadge,
  getSourceBadge,
  formatTimeAgo
} from './hrBadgeHelpers';

export type CandidateDetailTab =
  | 'onboarding'
  | 'contract_config'
  | 'timeline'
  | 'interviews'
  | 'emails'
  | 'notes';

interface HRCandidateDetailPageProps {
  candidateId: number;
  initialTab?: CandidateDetailTab;
  refreshSignal?: number;
  onBack: () => void;
  onEditCandidate: (cand: HRCandidate) => void;
  onDeleteCandidate: (cand: HRCandidate) => void;
  onOpenSendEmail: (candId: number) => void;
  onCandidateUpdated: () => void;
}

export const HRCandidateDetailPage: React.FC<HRCandidateDetailPageProps> = ({
  candidateId,
  initialTab = 'onboarding',
  refreshSignal = 0,
  onBack,
  onEditCandidate,
  onDeleteCandidate,
  onOpenSendEmail,
  onCandidateUpdated
}) => {
  const [detailData, setDetailData] = useState<{
    candidate: HRCandidate;
    activities: HRCandidateActivity[];
    email_logs: HREmailLog[];
    email_replies: HREmailReply[];
    interviews: HRInterview[];
  } | null>(null);
  const [onboardingDetail, setOnboardingDetail] = useState<any>(null);
  const [departments, setDepartments] = useState<HRDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CandidateDetailTab>(initialTab);

  // Notes
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Sensitive data reveal
  const [revealedSensitive, setRevealedSensitive] = useState<{
    nik_unmasked?: string;
    account_number_unmasked?: string;
  } | null>(null);

  // Contract Preview & PM Signature Modal
  const [previewContract, setPreviewContract] = useState<HRContract | null>(null);
  const [pmSignatureData, setPmSignatureData] = useState<string | null>(null);
  const [isPmSigning, setIsPmSigning] = useState(false);

  // Onboarding Link Generation
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [linkExpiryDays, setLinkExpiryDays] = useState(14);

  // Employment Config Form
  const [empConfig, setEmpConfig] = useState({
    job_title: '',
    department: 'Digital Marketing',
    department_id: '' as string | number,
    employment_type: 'freelance',
    work_arrangement: 'remote',
    work_location: 'Remote / Bandung, Indonesia',
    start_date: new Date().toISOString().slice(0, 10),
    contract_duration: '6 Bulan (Evaluasi Berkala)',
    supervisor_name: 'Dzikri Rabbani',
    supervisor_title: 'Project Manager – 1s Labs',
    compensation_amount: '',
    payment_schedule: 'Bulanan / Per Milestone Proyek',
    job_description: '',
    responsibilities: '',
    deliverables_kpi: '',
    special_terms: '',
    selection_result: 'Accepted / Selected'
  });
  const [isSavingEmpConfig, setIsSavingEmpConfig] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, candidateId]);

  const loadCandidateFullDetail = async () => {
    setIsLoading(true);
    setRevealedSensitive(null);
    try {
      const [res, onbRes] = await Promise.all([
        api.hr.getCandidate(candidateId),
        api.hr.getCandidateOnboardingDetail(candidateId)
      ]);
      if (res.success) {
        setDetailData(res);
      }
      if (onbRes.success) {
        setOnboardingDetail(onbRes);
        const ei = onbRes.employment_info;
        const c = res.candidate;
        setEmpConfig({
          job_title: ei?.job_title || c?.position_name || 'Digital Marketing Specialist',
          department: ei?.department || c?.department || 'Digital Marketing',
          department_id: ei?.department_id || '',
          employment_type:
            ei?.employment_type || c?.employment_type_assigned || c?.position_employment_type || 'freelance',
          work_arrangement: ei?.work_arrangement || c?.work_arrangement_assigned || 'remote',
          work_location: ei?.work_location || 'Remote / Bandung, Indonesia',
          start_date: ei?.start_date
            ? String(ei.start_date).slice(0, 10)
            : c?.start_date_assigned
            ? String(c.start_date_assigned).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          contract_duration: ei?.contract_duration || c?.contract_duration_assigned || '6 Bulan (Evaluasi Berkala)',
          supervisor_name: ei?.supervisor_name || c?.supervisor_assigned || 'Dzikri Rabbani',
          supervisor_title: (ei?.supervisor_title || 'Project Manager – 1s Labs').replace(/1sLabs/g, '1s Labs'),
          compensation_amount: ei?.compensation_amount || c?.compensation_info || '',
          payment_schedule: ei?.payment_schedule || c?.payment_schedule_assigned || 'Bulanan / Per Milestone Proyek',
          job_description: ei?.job_description || c?.job_description_assigned || '',
          responsibilities: ei?.responsibilities || '',
          deliverables_kpi: ei?.deliverables_kpi || '',
          special_terms: ei?.special_terms || '',
          selection_result: c?.selection_result || 'Accepted / Selected'
        });
      }
    } catch {
      notify.error('Gagal memuat rincian kandidat.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCandidateFullDetail();
  }, [candidateId, refreshSignal]);

  useEffect(() => {
    api.hr.getDepartments().then(res => {
      if (res.success && Array.isArray(res.departments)) {
        setDepartments(res.departments.filter(d => d.is_active !== 0));
      }
    }).catch(() => {});
  }, []);

  const handleUpdateStatus = async (newStatus: HRPromotedStatus) => {
    if (!detailData) return;
    try {
      if (newStatus === 'offered' || newStatus === 'accepted' || newStatus === 'passed_interview') {
        const confirm = await Swal.fire({
          title: 'Kandidat Dinyatakan Lolos / Diterima!',
          text: 'Apakah Anda ingin langsung membuatkan Link Onboarding Personal otomatis agar kandidat dapat mengisi data administrasi, NDA, dan SPK?',
          icon: 'question',
          showCancelButton: true,
          showDenyButton: true,
          confirmButtonColor: '#18181b',
          denyButtonColor: '#059669',
          cancelButtonColor: '#71717a',
          confirmButtonText: 'Ya, Buat Link Onboarding',
          denyButtonText: 'Buat Link & Kirim Email',
          cancelButtonText: 'Ubah Status Saja'
        });

        await api.hr.updateCandidateStatus(candidateId, { recruitment_status: newStatus });

        if (confirm.isConfirmed || confirm.isDenied) {
          const linkRes = await api.hr.generateOnboardingLink(candidateId, {
            expires_in_days: 14,
            send_email: confirm.isDenied,
            auto_accept: true
          });
          if (linkRes.success) {
            notify.success(linkRes.message);
            setActiveTab('onboarding');
          }
        } else {
          notify.success(`Status seleksi diperbarui ke: ${newStatus}`);
        }
      } else {
        await api.hr.updateCandidateStatus(candidateId, { recruitment_status: newStatus });
        notify.success(`Status seleksi diperbarui ke: ${newStatus}`);
      }

      await loadCandidateFullDetail();
      onCandidateUpdated();
    } catch (err: any) {
      notify.error(err.message || 'Gagal memperbarui status.');
    }
  };

  const handleGenerateOnboardingLink = async (options: { regenerate?: boolean; send_email?: boolean } = {}) => {
    if (!detailData) return;
    const cand = detailData.candidate;
    const isEligible = ELIGIBLE_ONBOARDING_STATUSES.includes(cand.recruitment_status);

    if (!isEligible) {
      const confirmAccept = await Swal.fire({
        title: 'Kandidat Belum Berstatus Accepted / Selected',
        text: `Link onboarding hanya dapat diberikan kepada kandidat yang telah lolos seleksi. Ubah status "${cand.full_name}" menjadi "Accepted / Selected (Offered)" dan buat link onboarding sekarang?`,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#18181b',
        cancelButtonColor: '#71717a',
        confirmButtonText: 'Ya, Terima & Buat Link Onboarding',
        cancelButtonText: 'Batal'
      });

      if (!confirmAccept.isConfirmed) return;
    }

    setIsGeneratingLink(true);
    try {
      const res = await api.hr.generateOnboardingLink(cand.id, {
        expires_in_days: linkExpiryDays,
        send_email: options.send_email || false,
        regenerate: options.regenerate || false,
        auto_accept: true
      });
      if (res.success) {
        notify.success(res.message);
        await loadCandidateFullDetail();
        setActiveTab('onboarding');
        onCandidateUpdated();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal membuat link onboarding.');
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleCopyOnboardingLink = (url: string) => {
    navigator.clipboard.writeText(url);
    notify.success('Link onboarding personal berhasil disalin ke clipboard!');
  };

  const handleSendOnboardingViaWhatsApp = async (url: string) => {
    if (!detailData) return;
    const cand = detailData.candidate;
    try {
      await api.hr.sendOnboardingLink(cand.id, 'whatsapp');
      const cleanPhone = (cand.phone || '').replace(/\D/g, '').replace(/^0/, '62');
      const msg = encodeURIComponent(
        `Halo ${cand.full_name},\n\nSelamat! Anda telah dinyatakan lolos seleksi untuk bergabung bersama *1s Labs* pada posisi *${cand.position_name || 'Tim 1s Labs'}*.\n\nSilakan lengkapi data administrasi serta tanda tangan dokumen NDA & SPK melalui Portal Onboarding Personal Anda berikut ini:\n${url}\n\nTerima kasih,\n*Tim HR 1s Labs*`
      );
      window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
      loadCandidateFullDetail();
    } catch {
      notify.error('Gagal mencatat pengiriman WhatsApp.');
    }
  };

  const handleSendOnboardingViaEmail = async () => {
    if (!detailData) return;
    try {
      const res = await api.hr.sendOnboardingLink(detailData.candidate.id, 'email');
      if (res.success) {
        notify.success(res.message);
        loadCandidateFullDetail();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengirim email onboarding.');
    }
  };

  const handleRevokeOnboardingLink = async () => {
    const confirm = await Swal.fire({
      title: 'Nonaktifkan Link Onboarding?',
      text: 'Kandidat tidak akan bisa mengakses tautan ini lagi sampai Anda membuat ulang link baru.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'Ya, Nonaktifkan',
      cancelButtonText: 'Batal'
    });
    if (!confirm.isConfirmed) return;

    try {
      const res = await api.hr.revokeOnboardingLink(candidateId);
      if (res.success) {
        notify.success(res.message);
        loadCandidateFullDetail();
        onCandidateUpdated();
      }
    } catch {
      notify.error('Gagal menonaktifkan link.');
    }
  };

  const handleSaveEmploymentConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingEmpConfig(true);
    try {
      const res = await api.hr.configureCandidateEmployment(candidateId, empConfig);
      if (res.success) {
        notify.success(res.message);
        await loadCandidateFullDetail();
        onCandidateUpdated();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan konfigurasi pekerjaan.');
    } finally {
      setIsSavingEmpConfig(false);
    }
  };

  const handleRevealSensitive = async () => {
    try {
      const res = await api.hr.revealCandidateSensitiveData(candidateId);
      if (res.success) {
        setRevealedSensitive(res);
        notify.info('Data sensitif (NIK & No Rekening) ditampilkan dan tercatat di Audit Log.');
      }
    } catch {
      notify.error('Gagal mendekripsi data sensitif.');
    }
  };

  const handlePmSignSubmit = async () => {
    if (!previewContract || !pmSignatureData) {
      notify.error('Harap gambar tanda tangan Project Manager pada area signature pad.');
      return;
    }
    setIsPmSigning(true);
    try {
      const res = await api.hr.pmSignContract(previewContract.id, {
        signature_image_data: pmSignatureData,
        signer_name: 'Dzikri Rabbani',
        signer_title: 'Project Manager – 1s Labs'
      });
      if (res.success) {
        notify.success(res.message);
        setPreviewContract(null);
        setPmSignatureData(null);
        await loadCandidateFullDetail();
        onCandidateUpdated();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menandatangani dokumen.');
    } finally {
      setIsPmSigning(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim()) return;
    setIsAddingNote(true);
    try {
      await api.hr.addCandidateNote(candidateId, newNoteText.trim());
      notify.success('Catatan berhasil disimpan!');
      setNewNoteText('');
      loadCandidateFullDetail();
    } catch {
      notify.error('Gagal menambahkan catatan.');
    } finally {
      setIsAddingNote(false);
    }
  };

  if (isLoading && !detailData) {
    return (
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-16 text-center shadow-xs">
        <RefreshCw className="w-6 h-6 animate-spin text-zinc-400 mx-auto mb-3" />
        <p className="text-xs font-medium text-zinc-500">Memuat rincian lengkap kandidat...</p>
      </div>
    );
  }

  if (!detailData) {
    return (
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-12 text-center shadow-xs space-y-4">
        <p className="text-sm font-semibold text-zinc-700">Data kandidat tidak ditemukan.</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Kandidat
        </button>
      </div>
    );
  }

  const cand = detailData.candidate;
  const onbPct = onboardingDetail?.onboarding?.completion_percentage || cand.onboarding_completion || 0;
  const initials = (cand.full_name || 'K')
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold shadow-2xs cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Daftar Kandidat
          </button>
          <span className="text-zinc-300">/</span>
          <span className="text-zinc-500 hidden sm:inline">Rincian Kandidat</span>
          <span className="text-zinc-300 hidden sm:inline">/</span>
          <span className="font-semibold text-zinc-900 truncate max-w-[220px]">{cand.full_name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEditCandidate(cand)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Profil
          </button>
          <button
            type="button"
            onClick={() => onDeleteCandidate(cand)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </button>
        </div>
      </div>

      {/* Candidate Overview Header Card */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-xs">
              {initials}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-zinc-900 tracking-tight">{cand.full_name}</h2>
                {getRecruitmentBadge(cand.recruitment_status)}
                {getEmailStatusBadge(cand.email_status)}
                {getSourceBadge(cand.source)}
                {onboardingDetail?.employee_record && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600 text-white font-mono">
                    <UserCheck className="w-3 h-3" />
                    {onboardingDetail.employee_record.employee_id}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-800">
                  <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
                  {cand.position_name || 'Posisi di 1s Labs'} ({cand.department || 'Tim 1s Labs'})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  {cand.email}
                </span>
                {cand.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-400" />
                    {cand.phone}
                  </span>
                )}
                {cand.domicile && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    {cand.domicile}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-zinc-500">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  Daftar: {new Date(cand.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} ({formatTimeAgo(cand.last_activity_at)})
                </span>
              </div>

              {(cand.resume_url || cand.portfolio_url) && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {cand.resume_url && (
                    <a
                      href={cand.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold border border-blue-200/70"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Lihat CV / Resume
                    </a>
                  )}
                  {cand.portfolio_url && (
                    <a
                      href={cand.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold border border-indigo-200/70"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Portofolio / LinkedIn
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Quick Control Box */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-zinc-500 whitespace-nowrap">Status Seleksi:</span>
              <select
                value={cand.recruitment_status}
                onChange={e => handleUpdateStatus(e.target.value as HRPromotedStatus)}
                className="h-9 px-3 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-800 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                <option value="new_candidate">New Application</option>
                <option value="contacted">Contacted</option>
                <option value="responded">Responded</option>
                <option value="screening">Under Review (Screening)</option>
                <option value="interview_scheduled">Interview Scheduled</option>
                <option value="interview_completed">Interview Completed</option>
                <option value="passed_interview">Passed Interview</option>
                <option value="offered">Accepted / Selected (Offered)</option>
                <option value="onboarding_pending">Onboarding Pending</option>
                <option value="documents_pending">Documents Pending</option>
                <option value="hr_verification">HR Verification</option>
                <option value="active_employee">Active Employee</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateOnboardingLink()}
                disabled={isGeneratingLink}
                className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                {onboardingDetail?.onboarding_url ? 'Kelola Onboarding Link' : 'Generate Onboarding Link'}
              </button>
              <button
                type="button"
                onClick={() => onOpenSendEmail(cand.id)}
                className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Kirim Email
              </button>
            </div>
          </div>
        </div>

        {/* Summary Strip (4 clean blocks) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-zinc-100 text-xs">
          <div className="p-3 rounded-xl bg-zinc-50/80 border border-zinc-200/70">
            <span className="text-[11px] text-zinc-500 block">Progress Onboarding</span>
            <div className="flex items-center justify-between mt-1">
              <strong className="text-sm font-bold text-zinc-900">{onbPct}%</strong>
              <span className="text-[10px] text-zinc-500">
                Step {onboardingDetail?.onboarding?.current_step || 1}/8
              </span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-50/80 border border-zinc-200/70">
            <span className="text-[11px] text-zinc-500 block">Status NDA</span>
            <strong className="text-xs font-bold text-zinc-900 capitalize mt-1 block">
              {(onboardingDetail?.onboarding?.nda_status || cand.nda_status || 'not_started').replace(/_/g, ' ')}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-zinc-50/80 border border-zinc-200/70">
            <span className="text-[11px] text-zinc-500 block">Status SPK</span>
            <strong className="text-xs font-bold text-zinc-900 capitalize mt-1 block">
              {(onboardingDetail?.onboarding?.spk_status || cand.spk_status || 'not_started').replace(/_/g, ' ')}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-zinc-50/80 border border-zinc-200/70">
            <span className="text-[11px] text-zinc-500 block">Verifikasi &amp; Status Pekerja</span>
            <strong className="text-xs font-bold text-zinc-900 capitalize mt-1 block">
              {onboardingDetail?.employee_record
                ? `Active (${onboardingDetail.employee_record.employee_id})`
                : (onboardingDetail?.onboarding?.hr_verification_status || 'Belum Diajukan').replace(/_/g, ' ')}
            </strong>
          </div>
        </div>
      </div>

      {/* Main Content Card with Clean Tabs */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex overflow-x-auto border-b border-zinc-200 px-6 bg-zinc-50/50 text-xs font-semibold">
          {[
            { id: 'onboarding' as CandidateDetailTab, label: 'Onboarding & NDA/SPK' },
            { id: 'contract_config' as CandidateDetailTab, label: 'Konfigurasi Pekerjaan & SPK' },
            { id: 'timeline' as CandidateDetailTab, label: `Aktivitas (${detailData.activities.length})` },
            { id: 'interviews' as CandidateDetailTab, label: `Interview (${detailData.interviews.length})` },
            { id: 'emails' as CandidateDetailTab, label: `Email (${detailData.email_logs.length + detailData.email_replies.length})` },
            { id: 'notes' as CandidateDetailTab, label: 'Profil & Catatan HR' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3.5 px-4 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-6">
          {/* TAB 1: ONBOARDING & NDA/SPK */}
          {activeTab === 'onboarding' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal Onboarding Link Card */}
                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-zinc-900" />
                      <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                        Personalized Employee Onboarding Link
                      </h4>
                    </div>
                    {onboardingDetail?.token_record && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          onboardingDetail.token_record.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : onboardingDetail.token_record.status === 'completed'
                            ? 'bg-zinc-900 text-white'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        Token: {onboardingDetail.token_record.status}
                      </span>
                    )}
                  </div>

                  {onboardingDetail?.onboarding_url ? (
                    <>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={onboardingDetail.onboarding_url}
                          className="flex-1 text-xs font-mono p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-800 select-all"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopyOnboardingLink(onboardingDetail.onboarding_url)}
                          className="px-3 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Salin
                        </button>
                        <a
                          href={onboardingDetail.onboarding_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700"
                          title="Buka Halaman Onboarding di Tab Baru"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-zinc-600">
                        <div className="p-2.5 rounded-lg bg-white border border-zinc-200/70">
                          <span className="text-zinc-400 block text-[10px]">Dibuat Pada</span>
                          <strong>{new Date(onboardingDetail.token_record.created_at).toLocaleDateString('id-ID')}</strong>
                        </div>
                        <div className="p-2.5 rounded-lg bg-white border border-zinc-200/70">
                          <span className="text-zinc-400 block text-[10px]">Kedaluwarsa</span>
                          <strong>{new Date(onboardingDetail.token_record.expires_at).toLocaleDateString('id-ID')}</strong>
                        </div>
                        <div className="p-2.5 rounded-lg bg-white border border-zinc-200/70">
                          <span className="text-zinc-400 block text-[10px]">Terakhir Diakses</span>
                          <strong>
                            {onboardingDetail.token_record.last_accessed_at
                              ? new Date(onboardingDetail.token_record.last_accessed_at).toLocaleDateString('id-ID')
                              : 'Belum diakses'}
                          </strong>
                        </div>
                        <div className="p-2.5 rounded-lg bg-white border border-zinc-200/70">
                          <span className="text-zinc-400 block text-[10px]">Dikirim Via</span>
                          <strong className="uppercase">{onboardingDetail.token_record.sent_via || 'Manual'}</strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/70">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleSendOnboardingViaEmail}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Kirim Email
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendOnboardingViaWhatsApp(onboardingDetail.onboarding_url)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Kirim WhatsApp
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleGenerateOnboardingLink({ regenerate: true })}
                            className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Buat Ulang
                          </button>
                          {onboardingDetail.token_record.status === 'active' && (
                            <button
                              type="button"
                              onClick={handleRevokeOnboardingLink}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Ban className="w-3 h-3" />
                              Nonaktifkan
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        Kandidat ini belum memiliki link onboarding personal. Pastikan konfigurasi pekerjaan &amp; kompensasi sudah sesuai, lalu generate link onboarding.
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={linkExpiryDays}
                          onChange={e => setLinkExpiryDays(Number(e.target.value))}
                          className="p-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
                        >
                          <option value={7}>Berlaku 7 Hari</option>
                          <option value={14}>Berlaku 14 Hari</option>
                          <option value={30}>Berlaku 30 Hari</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleGenerateOnboardingLink({ send_email: false })}
                          disabled={isGeneratingLink}
                          className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          Generate Link
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGenerateOnboardingLink({ send_email: true })}
                          disabled={isGeneratingLink}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Generate &amp; Kirim Email
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Tracker Card */}
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                        Progress Tracker Onboarding &amp; Verifikasi
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        Tahap Saat Ini: Step {onboardingDetail?.onboarding?.current_step || 1} dari 8
                      </p>
                    </div>
                    <span className="text-xl font-extrabold text-zinc-900">{onbPct}%</span>
                  </div>

                  <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${onbPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        onbPct === 100 ? 'bg-emerald-600' : 'bg-zinc-900'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      { label: 'Administration', val: onboardingDetail?.onboarding?.administration_status || 'not_started' },
                      { label: 'NDA Status', val: onboardingDetail?.onboarding?.nda_status || 'not_started' },
                      { label: 'SPK Status', val: onboardingDetail?.onboarding?.spk_status || 'not_started' },
                      { label: 'TTD Kandidat', val: onboardingDetail?.onboarding?.candidate_signature_status || 'pending' },
                      { label: 'TTD Project Manager', val: onboardingDetail?.onboarding?.pm_signature_status || 'pending' },
                      { label: 'Verifikasi HR', val: onboardingDetail?.onboarding?.hr_verification_status || 'pending' }
                    ].map((item, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/50">
                        <span className="text-[10px] text-zinc-400 font-medium block">{item.label}</span>
                        <span className="font-bold text-zinc-900 capitalize mt-0.5 block truncate">
                          {String(item.val).replace(/_/g, ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submitted Administration Data Summary (With Privacy Masking) */}
              {(onboardingDetail?.personal_info || onboardingDetail?.bank_info) && (
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-emerald-600" />
                      Data Administrasi &amp; Rekening (Terproteksi Enkripsi AES-256)
                    </h4>
                    <button
                      type="button"
                      onClick={handleRevealSensitive}
                      className="text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 cursor-pointer"
                    >
                      {revealedSensitive ? 'Data Terbuka (Audit Logged)' : 'Buka Masking NIK & Rekening'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {onboardingDetail.personal_info && (
                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-2">
                        <div className="font-bold text-zinc-900">Identitas Pribadi (KTP)</div>
                        <div>
                          <span className="text-zinc-400">Nama KTP:</span>{' '}
                          <strong>{onboardingDetail.personal_info.full_name_ktp}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-400">NIK:</span>{' '}
                          <strong className="font-mono text-zinc-900">
                            {revealedSensitive?.nik_unmasked || onboardingDetail.personal_info.nik_masked}
                          </strong>
                        </div>
                        <div>
                          <span className="text-zinc-400">Alamat KTP:</span>{' '}
                          {onboardingDetail.personal_info.address_ktp}
                        </div>
                        <div>
                          <span className="text-zinc-400">Telepon &amp; Email:</span>{' '}
                          {onboardingDetail.personal_info.phone} / {onboardingDetail.personal_info.personal_email}
                        </div>
                      </div>
                    )}

                    {onboardingDetail.bank_info && (
                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-2">
                        <div className="font-bold text-zinc-900">Rekening Pembayaran Kompensasi</div>
                        <div>
                          <span className="text-zinc-400">Nama Bank:</span>{' '}
                          <strong>{onboardingDetail.bank_info.bank_name}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-400">No. Rekening:</span>{' '}
                          <strong className="font-mono text-zinc-900">
                            {revealedSensitive?.account_number_unmasked || onboardingDetail.bank_info.account_number_masked}
                          </strong>
                        </div>
                        <div>
                          <span className="text-zinc-400">Pemilik Rekening:</span>{' '}
                          <strong>{onboardingDetail.bank_info.account_holder_name}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* NDA & SPK Documents & Signatures Section */}
              {onboardingDetail?.contracts && onboardingDetail.contracts.length > 0 && (
                <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileSignature className="w-4 h-4 text-zinc-900" />
                    Dokumen Kontrak Otomatis (NDA &amp; SPK)
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {onboardingDetail.contracts.map((contract: HRContract) => (
                      <div
                        key={contract.id}
                        className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/60 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-zinc-900 text-white">
                              {contract.doc_type}
                            </span>
                            <span className="text-[10px] font-semibold capitalize px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700">
                              {contract.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="font-mono text-xs font-bold text-zinc-900 mt-2">{contract.document_number}</p>
                          <div className="mt-2 space-y-1 text-[11px] text-zinc-500">
                            <div>
                              TTD Kandidat:{' '}
                              {contract.candidate_signed_at ? (
                                <strong className="text-emerald-700">
                                  ✓ {new Date(contract.candidate_signed_at).toLocaleString('id-ID')}
                                </strong>
                              ) : (
                                <span className="text-amber-600">Menunggu Kandidat</span>
                              )}
                            </div>
                            <div>
                              TTD Project Manager:{' '}
                              {contract.pm_signed_at ? (
                                <strong className="text-emerald-700">
                                  ✓ {new Date(contract.pm_signed_at).toLocaleString('id-ID')}
                                </strong>
                              ) : (
                                <span className="text-amber-600">Menunggu Dzikri Rabbani</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/70">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewContract(contract);
                              setPmSignatureData(null);
                            }}
                            className="flex-1 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <PenTool className="w-3 h-3" />
                            {contract.pm_signed_at ? 'Preview & Audit' : 'Preview & TTD PM'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadContractAsPdf(contract.rendered_html, contract.document_number, contract.doc_type)
                            }
                            className="py-2 px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            PDF
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EMPLOYMENT & SPK CONFIGURATION */}
          {activeTab === 'contract_config' && (
            <form onSubmit={handleSaveEmploymentConfig} className="space-y-4 max-w-4xl">
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
                <strong>Konfigurasi Pekerjaan &amp; Kontrak SPK:</strong> Data di bawah ini digunakan untuk mengisi
                bagian <em>Employment Information</em> pada portal kandidat serta menyinkronkan dokumen{' '}
                <strong>Surat Perjanjian Kerja (SPK)</strong> dan <strong>NDA</strong> secara otomatis.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Jabatan / Posisi (Job Title)</label>
                  <input
                    type="text"
                    required
                    value={empConfig.job_title}
                    onChange={e => setEmpConfig({ ...empConfig, job_title: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Departemen</label>
                  {departments.length > 0 ? (
                    <select
                      required
                      value={empConfig.department}
                      onChange={e => {
                        const chosenName = e.target.value;
                        const match = departments.find(d => d.name === chosenName);
                        setEmpConfig({
                          ...empConfig,
                          department: chosenName,
                          department_id: match?.id || ''
                        });
                      }}
                      className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                    >
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.name}>
                          {dept.name} ({dept.code})
                        </option>
                      ))}
                      {!departments.some(d => d.name === empConfig.department) && empConfig.department && (
                        <option value={empConfig.department}>{empConfig.department}</option>
                      )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={empConfig.department}
                      onChange={e => setEmpConfig({ ...empConfig, department: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Employment Type</label>
                  <select
                    value={empConfig.employment_type}
                    onChange={e => setEmpConfig({ ...empConfig, employment_type: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="full_time">Full-Time</option>
                    <option value="part_time">Part-Time</option>
                    <option value="freelance">Freelance</option>
                    <option value="contract">Contract (PKWT)</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Work Arrangement</label>
                  <select
                    value={empConfig.work_arrangement}
                    onChange={e => setEmpConfig({ ...empConfig, work_arrangement: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-Site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Lokasi Kerja</label>
                  <input
                    type="text"
                    value={empConfig.work_location}
                    onChange={e => setEmpConfig({ ...empConfig, work_location: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Tanggal Mulai (Start Date)</label>
                  <input
                    type="date"
                    value={empConfig.start_date}
                    onChange={e => setEmpConfig({ ...empConfig, start_date: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Durasi Kontrak / Masa Kerja</label>
                  <input
                    type="text"
                    value={empConfig.contract_duration}
                    onChange={e => setEmpConfig({ ...empConfig, contract_duration: e.target.value })}
                    placeholder="Contoh: 6 Bulan / 1 Tahun / Per Proyek"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Nilai Fee / Kompensasi (SPK Pasal 7)</label>
                  <input
                    type="text"
                    value={empConfig.compensation_amount}
                    onChange={e => setEmpConfig({ ...empConfig, compensation_amount: e.target.value })}
                    placeholder="Contoh: Rp 4.500.000 / bulan atau Komisi 20% per Proyek Closing"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Jadwal &amp; Sistem Pembayaran (SPK Pasal 8)</label>
                  <input
                    type="text"
                    value={empConfig.payment_schedule}
                    onChange={e => setEmpConfig({ ...empConfig, payment_schedule: e.target.value })}
                    placeholder="Contoh: Setiap tanggal 25 akhir bulan / Setelah klien melunasi invoice"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Supervisor / Project Manager</label>
                  <input
                    type="text"
                    value={empConfig.supervisor_name}
                    onChange={e => setEmpConfig({ ...empConfig, supervisor_name: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Jabatan Supervisor</label>
                  <input
                    type="text"
                    value={empConfig.supervisor_title}
                    onChange={e => setEmpConfig({ ...empConfig, supervisor_title: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Ruang Lingkup Pekerjaan (Job Description)</label>
                <textarea
                  rows={3}
                  value={empConfig.job_description}
                  onChange={e => setEmpConfig({ ...empConfig, job_description: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Tanggung Jawab Utama &amp; Target Deliverables (KPI)</label>
                <textarea
                  rows={2}
                  value={empConfig.deliverables_kpi}
                  onChange={e => setEmpConfig({ ...empConfig, deliverables_kpi: e.target.value })}
                  placeholder="Target pencapaian dan deliverables pekerjaan..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingEmpConfig}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {isSavingEmpConfig ? 'Menyimpan & Menyinkronkan Kontrak...' : 'Simpan Konfigurasi & Update NDA/SPK'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="max-w-3xl">
              {detailData.activities.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-10">Belum ada aktivitas tercatat.</p>
              ) : (
                <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
                  {detailData.activities.map(act => (
                    <div key={act.id} className="relative">
                      <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-zinc-900 border-2 border-white shadow-2xs" />
                      <div className="bg-zinc-50/80 border border-zinc-200/80 rounded-xl p-4 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-zinc-900">{act.title}</span>
                          <span className="text-[10px] text-zinc-400">
                            {new Date(act.created_at).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className="text-zinc-600">{act.description}</p>
                        <span className="text-[10px] text-zinc-400 block mt-1">Oleh: {act.created_by || 'Sistem'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: INTERVIEWS */}
          {activeTab === 'interviews' && (
            <div className="space-y-4 max-w-3xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                  Riwayat &amp; Jadwal Wawancara
                </h4>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await api.hr.inviteCandidateToInterview({
                        candidate_id: cand.id,
                        send_email: true
                      });
                      if (res.success) {
                        notify.success('Undangan interview mandiri berhasil dikirim!');
                        loadCandidateFullDetail();
                      }
                    } catch (err: any) {
                      notify.error(err.message || 'Gagal membuat undangan interview.');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
                >
                  + Buat Undangan Interview
                </button>
              </div>

              {detailData.interviews.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-10">Kandidat belum memiliki jadwal interview.</p>
              ) : (
                detailData.interviews.map(intv => (
                  <div key={intv.id} className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">
                        {intv.interview_date ? `${intv.interview_date} (${intv.interview_time})` : 'Menunggu Kandidat Memilih Slot'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-zinc-200 uppercase">
                        {intv.status}
                      </span>
                    </div>
                    {intv.interviewer_notes && (
                      <p className="text-zinc-600 bg-white p-2.5 rounded-lg border border-zinc-200/70">
                        Catatan Interviewer: {intv.interviewer_notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 5: EMAIL HISTORY */}
          {activeTab === 'emails' && (
            <div className="space-y-3 max-w-3xl">
              {detailData.email_logs.length === 0 && detailData.email_replies.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-10">Belum ada email rekrutmen yang tercatat.</p>
              ) : (
                <>
                  {detailData.email_replies.map(rep => (
                    <div key={`rep-${rep.id}`} className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Balasan Masuk dari Kandidat
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {new Date(rep.received_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <p className="font-semibold text-zinc-800">{rep.subject}</p>
                      <div className="mt-2 bg-white p-3 rounded-lg border border-emerald-100 text-zinc-700 whitespace-pre-wrap">
                        {rep.body_text}
                      </div>
                    </div>
                  ))}

                  {detailData.email_logs.map(log => (
                    <div key={`log-${log.id}`} className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-zinc-800 flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5 text-zinc-500" />
                          Email Keluar (hr@1slabs.my.id)
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {new Date(log.sent_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <p className="font-semibold text-zinc-800">{log.subject}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* TAB 6: CANDIDATE PROFILE & INTERNAL HR NOTES */}
          {activeTab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3 text-xs bg-zinc-50 p-5 rounded-2xl border border-zinc-200/80">
                <h4 className="font-bold text-zinc-900 uppercase tracking-wider">Profil Pelamar</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-zinc-400 block">Domisili</span>
                    <strong>{cand.domicile || '-'}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Pendidikan</span>
                    <strong>{cand.education || '-'}</strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-zinc-400 block">Keahlian / Skill</span>
                    <strong>{cand.skills || '-'}</strong>
                  </div>
                  {cand.work_experience && (
                    <div className="sm:col-span-2">
                      <span className="text-zinc-400 block">Pengalaman Kerja</span>
                      <p className="mt-0.5 text-zinc-700 whitespace-pre-line">{cand.work_experience}</p>
                    </div>
                  )}
                  {cand.cover_letter && (
                    <div className="sm:col-span-2">
                      <span className="text-zinc-400 block">Cover Letter / Motivasi</span>
                      <p className="mt-0.5 text-zinc-700 whitespace-pre-line">{cand.cover_letter}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Tambah Catatan Evaluasi HR
                  </label>
                  <textarea
                    rows={4}
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    placeholder="Tuliskan hasil seleksi, evaluasi interview, atau catatan kompensasi..."
                    className="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddNote}
                      disabled={!newNoteText.trim() || isAddingNote}
                      className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 text-white text-xs font-semibold cursor-pointer"
                    >
                      {isAddingNote ? 'Menyimpan...' : 'Simpan Catatan'}
                    </button>
                  </div>
                </div>

                {cand.notes && (
                  <div className="pt-3 border-t border-zinc-100">
                    <h5 className="text-xs font-bold text-zinc-700 mb-1.5">Catatan Kandidat:</h5>
                    <div className="p-3.5 bg-zinc-50 rounded-xl text-zinc-700 text-xs whitespace-pre-wrap border border-zinc-200/70">
                      {cand.notes}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contract Preview & Project Manager Signature Modal */}
      {previewContract && (
        <div className="fixed inset-0 z-60 bg-zinc-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  Pratinjau Dokumen Resmi &amp; Tanda Tangan Project Manager ({previewContract.doc_type})
                </h3>
                <p className="text-xs text-zinc-500 font-mono">{previewContract.document_number}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadContractAsPdf(previewContract.rendered_html, previewContract.document_number, previewContract.doc_type)
                  }
                  className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewContract(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-zinc-100/80 space-y-6">
              <div
                className="bg-white rounded-2xl shadow-md overflow-hidden"
                dangerouslySetInnerHTML={{ __html: previewContract.rendered_html }}
              />

              <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      Otorisasi &amp; Tanda Tangan Project Manager 1s Labs
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Penanda Tangan Pihak Pertama: <strong>Dzikri Rabbani</strong> (Project Manager – 1s Labs)
                    </p>
                  </div>
                  {previewContract.pm_signed_at && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ Telah Ditandatangani PM ({new Date(previewContract.pm_signed_at).toLocaleString('id-ID')})
                    </span>
                  )}
                </div>

                <SignaturePad
                  key={`pm-sig-cand-${previewContract.id}`}
                  onChange={setPmSignatureData}
                  label="Tanda Tangan Digital Project Manager (Dzikri Rabbani)"
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPreviewContract(null)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={handlePmSignSubmit}
                    disabled={!pmSignatureData || isPmSigning}
                    className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-semibold cursor-pointer"
                  >
                    {isPmSigning ? 'Menyimpan Tanda Tangan...' : 'Setujui & Tandatangani sebagai Project Manager'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

