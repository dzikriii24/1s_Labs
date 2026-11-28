import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Briefcase,
  RefreshCw,
  X,
  Eye,
  Link2,
  Download,
  UserCheck,
  MoreHorizontal,
  ArrowUpRight,
  RotateCcw
} from 'lucide-react';
import Swal from 'sweetalert2';
import {
  formatTextToEmailHtml,
  htmlToFormattedText,
  cleanMojibake,
  substitutePlaceholders
} from '../../../../utils/emailFormatter';
import {
  api,
  HRCandidate,
  HRPosition
} from '../../../../services/api';
import notify from '../../../../lib/notify';
import {
  ELIGIBLE_ONBOARDING_STATUSES,
  getEmailStatusBadge,
  getRecruitmentBadge,
  getDocMiniBadge,
  getSourceBadge,
  formatTimeAgo
} from './hrBadgeHelpers';
import { HRCandidateDetailPage, CandidateDetailTab } from './HRCandidateDetailPage';

interface HRCandidatesTabProps {
  onOpenComposeModal?: (selectedCandidateIds: number[]) => void;
  preselectedCandidateId?: number | null;
  preselectedPositionId?: string | number | null;
  onSelectCandidateDetail?: (candId: number | null) => void;
}

export const HRCandidatesTab: React.FC<HRCandidatesTabProps> = ({
  preselectedCandidateId,
  preselectedPositionId,
  onSelectCandidateDetail
}) => {
  const [candidates, setCandidates] = useState<HRCandidate[]>([]);
  const [positions, setPositions] = useState<HRPosition[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPositionId, setSelectedPositionId] = useState<string>(
    preselectedPositionId ? String(preselectedPositionId) : 'all'
  );
  const [selectedRecStatus, setSelectedRecStatus] = useState<string>('all');
  const [selectedEmailStatus, setSelectedEmailStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('last_activity_at');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Row Actions Dropdown Menu (viewport-positioned to avoid overflow clipping)
  const [actionMenuState, setActionMenuState] = useState<{
    candidate: HRCandidate;
    top: number;
    right: number;
    openUpward: boolean;
  } | null>(null);

  // Add / Edit Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<HRCandidate | null>(null);

  // Dedicated Candidate Detail Page State
  const [detailCandidateId, setDetailCandidateId] = useState<number | null>(preselectedCandidateId || null);
  const [detailInitialTab, setDetailInitialTab] = useState<CandidateDetailTab>('onboarding');
  const [detailRefreshSignal, setDetailRefreshSignal] = useState(0);

  // Add/Edit Candidate Form State
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    position_id: '',
    source: 'website',
    domicile: '',
    education: '',
    skills: '',
    selection_result: '',
    compensation_info: '',
    notes: '',
    resume_url: '',
    portfolio_url: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bulk Email Modal
  const [isBulkEmailModalOpen, setIsBulkEmailModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [isSendingBulk, setIsSendingBulk] = useState(false);

  useEffect(() => {
    setDetailCandidateId(preselectedCandidateId || null);
  }, [preselectedCandidateId]);

  useEffect(() => {
    if (preselectedPositionId) {
      setSelectedPositionId(String(preselectedPositionId));
    }
  }, [preselectedPositionId]);

  useEffect(() => {
    api.hr.getPositions().then(res => {
      if (res.success) {
        setPositions(res.positions);
        if (res.positions.length > 0 && !formData.position_id) {
          setFormData(prev => ({ ...prev, position_id: String(res.positions[0].id) }));
        }
      }
    });

    api.hr.getEmailTemplates().then(res => {
      if (res.success) setTemplates(res.templates);
    });
  }, []);

  // Close row dropdown on outside click, Escape, or window scroll/resize
  useEffect(() => {
    if (!actionMenuState) return;
    const handleClose = () => setActionMenuState(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenuState(null);
    };
    window.addEventListener('click', handleClose);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('click', handleClose);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [actionMenuState]);

  const fetchCandidates = async () => {
    setIsLoading(true);
    try {
      const res = await api.hr.getCandidates({
        search: searchQuery.trim() || undefined,
        position_id: selectedPositionId === 'all' ? undefined : selectedPositionId,
        recruitment_status: selectedRecStatus === 'all' ? undefined : selectedRecStatus,
        email_status: selectedEmailStatus === 'all' ? undefined : selectedEmailStatus,
        sort_by: sortBy,
        order: 'DESC',
        page,
        limit: 20
      });

      if (res.success) {
        setCandidates(res.candidates);
        setTotalPages(res.pagination.total_pages);
        setTotalRecords(res.pagination.total);
      }
    } catch (err: any) {
      console.warn('Failed to fetch candidates:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [searchQuery, selectedPositionId, selectedRecStatus, selectedEmailStatus, sortBy, page]);

  const openCandidateDetailPage = (candId: number, tab: CandidateDetailTab = 'onboarding') => {
    setDetailInitialTab(tab);
    setDetailCandidateId(candId);
    if (onSelectCandidateDetail) {
      onSelectCandidateDetail(candId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCandidateDetailPage = () => {
    setDetailCandidateId(null);
    if (onSelectCandidateDetail) {
      onSelectCandidateDetail(null);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPositionId !== 'all' ||
    selectedRecStatus !== 'all' ||
    selectedEmailStatus !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedPositionId('all');
    setSelectedRecStatus('all');
    setSelectedEmailStatus('all');
    setPage(1);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(candidates.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (candidates.length === 0) {
      notify.warning('Tidak ada data kandidat untuk diekspor.');
      return;
    }
    const headers = [
      'ID',
      'Nama Lengkap',
      'Email',
      'Telepon',
      'Posisi Dilamar',
      'Departemen',
      'Sumber',
      'Status Seleksi',
      'Status Onboarding',
      'Status NDA',
      'Status SPK',
      'Employee ID',
      'Tanggal Daftar'
    ];
    const rows = candidates.map(c => [
      c.id,
      `"${(c.full_name || '').replace(/"/g, '""')}"`,
      c.email,
      c.phone || '',
      `"${(c.position_name || '').replace(/"/g, '""')}"`,
      `"${(c.department || '').replace(/"/g, '""')}"`,
      c.source,
      c.recruitment_status,
      c.onboarding_status || 'not_started',
      c.onb_nda_status || c.nda_status || 'not_started',
      c.onb_spk_status || c.spk_status || 'not_started',
      c.active_employee_code || '-',
      c.created_at
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `1sLabs_HR_Candidates_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success('Data kandidat berhasil diekspor ke CSV.');
  };

  // Add Candidate
  const handleOpenAdd = () => {
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      position_id: positions.length > 0 ? String(positions[0].id) : '',
      source: 'linkedin',
      domicile: '',
      education: '',
      skills: '',
      selection_result: '',
      compensation_info: '',
      notes: '',
      resume_url: '',
      portfolio_url: ''
    });
    setIsAddModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name.trim() || !formData.email.trim() || !formData.position_id) {
      notify.error('Nama, email, dan posisi wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.hr.createCandidate({
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone || undefined,
        position_id: parseInt(formData.position_id, 10),
        source: formData.source,
        notes: formData.notes || undefined,
        resume_url: formData.resume_url || undefined,
        portfolio_url: formData.portfolio_url || undefined
      });

      if (res.success) {
        if (formData.domicile || formData.education || formData.skills || formData.compensation_info) {
          await api.hr.updateCandidate(res.candidate.id, {
            full_name: formData.full_name,
            email: formData.email,
            phone: formData.phone,
            position_id: parseInt(formData.position_id, 10),
            source: formData.source,
            domicile: formData.domicile,
            education: formData.education,
            skills: formData.skills,
            compensation_info: formData.compensation_info,
            notes: formData.notes
          });
        }
        notify.success('Kandidat baru berhasil ditambahkan!');
        setIsAddModalOpen(false);
        fetchCandidates();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menambahkan kandidat.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Candidate
  const handleOpenEdit = (cand: HRCandidate) => {
    setEditingCandidate(cand);
    setFormData({
      full_name: cand.full_name,
      email: cand.email,
      phone: cand.phone || '',
      position_id: String(cand.position_id),
      source: cand.source || 'other',
      domicile: cand.domicile || '',
      education: cand.education || '',
      skills: cand.skills || '',
      selection_result: cand.selection_result || '',
      compensation_info: cand.compensation_info || '',
      notes: cand.notes || '',
      resume_url: cand.resume_url || '',
      portfolio_url: cand.portfolio_url || ''
    });
    setIsEditModalOpen(true);
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCandidate) return;

    setIsSubmitting(true);
    try {
      await api.hr.updateCandidate(editingCandidate.id, {
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone || undefined,
        position_id: parseInt(formData.position_id, 10),
        source: formData.source,
        domicile: formData.domicile || undefined,
        education: formData.education || undefined,
        skills: formData.skills || undefined,
        selection_result: formData.selection_result || undefined,
        compensation_info: formData.compensation_info || undefined,
        notes: formData.notes || undefined,
        resume_url: formData.resume_url || undefined,
        portfolio_url: formData.portfolio_url || undefined
      });

      notify.success('Data kandidat berhasil diperbarui!');
      setIsEditModalOpen(false);
      fetchCandidates();
      if (detailCandidateId === editingCandidate.id) {
        setDetailRefreshSignal(s => s + 1);
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal memperbarui kandidat.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Candidate
  const handleDelete = async (cand: HRCandidate) => {
    const confirm = await Swal.fire({
      title: 'Hapus Kandidat?',
      text: `Apakah Anda yakin ingin menghapus data kandidat "${cand.full_name}" (${cand.email})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#18181b',
      cancelButtonColor: '#71717a',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    });

    if (confirm.isConfirmed) {
      try {
        await api.hr.deleteCandidate(cand.id);
        notify.success('Data kandidat berhasil dihapus.');
        fetchCandidates();
        if (detailCandidateId === cand.id) {
          closeCandidateDetailPage();
        }
      } catch (err: any) {
        notify.error(err.message || 'Gagal menghapus kandidat.');
      }
    }
  };

  // Generate Onboarding Link from Table Row Action Menu
  const handleGenerateOnboardingLinkFromTable = async (cand: HRCandidate) => {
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

    try {
      const res = await api.hr.generateOnboardingLink(cand.id, {
        expires_in_days: 14,
        send_email: false,
        regenerate: false,
        auto_accept: true
      });
      if (res.success) {
        notify.success(res.message);
        fetchCandidates();
        openCandidateDetailPage(cand.id, 'onboarding');
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal membuat link onboarding.');
    }
  };

  // Bulk Email
  const handleOpenBulkEmail = (overrideIds?: number[]) => {
    const targetIds = overrideIds && overrideIds.length > 0 ? overrideIds : selectedIds;
    if (targetIds.length === 0) {
      notify.warning('Pilih minimal satu kandidat dengan mencentang kotak seleksi.');
      return;
    }
    if (overrideIds && overrideIds.length > 0) {
      setSelectedIds(overrideIds);
    }
    setEmailSubject('');
    setEmailBody('');
    setSelectedTemplateKey('');
    setIsBulkEmailModalOpen(true);
  };

  const handleTemplateChange = (templateKey: string) => {
    setSelectedTemplateKey(templateKey);
    const tmpl = templates.find(t => t.template_key === templateKey);
    if (tmpl) {
      setEmailSubject(cleanMojibake(tmpl.subject));
      setEmailBody(htmlToFormattedText(tmpl.body_html));
    }
  };

  const handleSendBulkEmail = async () => {
    if (selectedIds.length === 0) return;
    if (!emailSubject.trim() || !emailBody.trim()) {
      notify.error('Subjek dan isi email wajib diisi.');
      return;
    }

    setIsSendingBulk(true);
    try {
      const res = await api.hr.sendEmails({
        candidate_ids: selectedIds,
        template_key: selectedTemplateKey || null,
        custom_subject: emailSubject,
        custom_body: emailBody,
        campaign_title: `Pengiriman ke ${selectedIds.length} Kandidat Terpilih`
      });

      if (res.success) {
        await Swal.fire({
          icon: 'success',
          title: 'Email Berhasil Diproses!',
          text: `Terkirim: ${res.result.sent} | Gagal: ${res.result.failed}`,
          confirmButtonColor: '#18181b'
        });
        setIsBulkEmailModalOpen(false);
        setSelectedIds([]);
        fetchCandidates();
        if (detailCandidateId) {
          setDetailRefreshSignal(s => s + 1);
        }
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengirim email.');
    } finally {
      setIsSendingBulk(false);
    }
  };

  const openRowActionMenu = (e: React.MouseEvent<HTMLButtonElement>, cand: HRCandidate) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 210;

    setActionMenuState(prev =>
      prev?.candidate.id === cand.id
        ? null
        : {
            candidate: cand,
            top: openUpward ? rect.top - 6 : rect.bottom + 6,
            right: window.innerWidth - rect.right,
            openUpward
          }
    );
  };

  return (
    <div className="space-y-5">
      {detailCandidateId ? (
        <HRCandidateDetailPage
          candidateId={detailCandidateId}
          initialTab={detailInitialTab}
          refreshSignal={detailRefreshSignal}
          onBack={closeCandidateDetailPage}
          onEditCandidate={handleOpenEdit}
          onDeleteCandidate={handleDelete}
          onOpenSendEmail={candId => handleOpenBulkEmail([candId])}
          onCandidateUpdated={fetchCandidates}
        />
      ) : (
        <>
          {/* Top Header & Toolbar */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xs overflow-hidden">
            {/* Header Row */}
            <div className="px-6 py-5 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-zinc-900 tracking-tight">
                    Manajemen Kandidat, Seleksi &amp; Onboarding Pekerja
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">
                    {totalRecords} Kandidat
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Kelola pendaftaran pelamar, tahap seleksi &amp; wawancara, Link Onboarding Personal, serta tanda tangan NDA &amp; SPK dalam satu alur.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenBulkEmail()}
                    className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Kirim Email ({selectedIds.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>

                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Tambah Kandidat
                </button>
              </div>
            </div>

            {/* Unified Search & Filters Bar */}
            <div className="px-6 py-4 bg-zinc-50/40 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
                <div className="relative lg:col-span-4">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari nama, email, nomor HP..."
                    className="w-full h-9 pl-9 pr-8 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setPage(1);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      title="Bersihkan pencarian"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={selectedPositionId}
                    onChange={e => {
                      setSelectedPositionId(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white font-medium text-zinc-700"
                  >
                    <option value="all">Semua Posisi</option>
                    {positions.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={selectedRecStatus}
                    onChange={e => {
                      setSelectedRecStatus(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white font-medium text-zinc-700"
                  >
                    <option value="all">Semua Status</option>
                    <option value="new_candidate">New Application</option>
                    <option value="contacted">Contacted</option>
                    <option value="responded">Responded</option>
                    <option value="screening">Under Review</option>
                    <option value="interview_scheduled">Interview Scheduled</option>
                    <option value="interview_completed">Interview Completed</option>
                    <option value="passed_interview">Passed Interview</option>
                    <option value="offered">Accepted / Selected</option>
                    <option value="onboarding_pending">Onboarding Pending</option>
                    <option value="documents_pending">Documents Pending</option>
                    <option value="hr_verification">HR Verification</option>
                    <option value="active_employee">Active Employee</option>
                    <option value="rejected">Rejected</option>
                    <option value="withdrawn">Withdrawn</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={selectedEmailStatus}
                    onChange={e => {
                      setSelectedEmailStatus(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white font-medium text-zinc-700"
                  >
                    <option value="all">Semua Email</option>
                    <option value="not_contacted">Belum Dikontak</option>
                    <option value="sent">Email Sent</option>
                    <option value="replied">Kandidat Membalas</option>
                    <option value="failed">Gagal / Bounce</option>
                  </select>
                </div>

                <div className="lg:col-span-2 flex items-center gap-1.5">
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="flex-1 h-9 px-2.5 text-xs rounded-xl border border-zinc-200 bg-white font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    title="Urutkan"
                  >
                    <option value="last_activity_at">Aktivitas Terkini</option>
                    <option value="created_at">Tanggal Daftar</option>
                    <option value="full_name">Nama (A-Z)</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="h-9 w-9 shrink-0 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 inline-flex items-center justify-center cursor-pointer"
                      title="Reset Filter"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={fetchCandidates}
                    className="h-9 w-9 shrink-0 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 inline-flex items-center justify-center cursor-pointer"
                    title="Refresh Data"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                <div className="flex items-center gap-2.5">
                  <span>
                    Menampilkan <strong className="text-zinc-900">{candidates.length}</strong> dari{' '}
                    <strong className="text-zinc-900">{totalRecords}</strong> kandidat
                  </span>
                  {selectedIds.length > 0 && (
                    <span className="inline-flex items-center gap-2 text-zinc-800 font-semibold bg-zinc-200/70 px-2.5 py-0.5 rounded-full">
                      {selectedIds.length} terpilih
                      <button
                        type="button"
                        onClick={() => setSelectedIds([])}
                        className="text-zinc-500 hover:text-zinc-900 underline font-normal cursor-pointer"
                      >
                        Batal
                      </button>
                    </span>
                  )}
                </div>
                <span className="text-zinc-400">
                  Klik nama kandidat atau tombol <strong>Rincian</strong> untuk membuka halaman detail penuh.
                </span>
              </div>
            </div>
          </div>

          {/* Candidates Table */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-600">
                <thead className="bg-zinc-50/80 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-100">
                  <tr>
                    <th className="p-4 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={candidates.length > 0 && selectedIds.length === candidates.length}
                        onChange={handleSelectAll}
                        className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                      />
                    </th>
                    <th className="px-4 py-3.5">Kandidat &amp; Kontak</th>
                    <th className="px-4 py-3.5">Posisi &amp; Sumber</th>
                    <th className="px-3 py-3.5">Status Seleksi</th>
                    <th className="px-3 py-3.5">Onboarding &amp; Dokumen</th>
                    <th className="px-3 py-3.5">Status Pekerja</th>
                    <th className="px-3 py-3.5">Terdaftar</th>
                    <th className="px-4 py-3.5 text-right w-[132px]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-zinc-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-zinc-400" />
                        Memuat data kandidat...
                      </td>
                    </tr>
                  ) : candidates.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-zinc-400">
                        <Users className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                        Belum ada kandidat yang sesuai kriteria pencarian.
                      </td>
                    </tr>
                  ) : (
                    candidates.map(cand => {
                      const isChecked = selectedIds.includes(cand.id);
                      const onbPct = cand.onboarding_completion || 0;

                      return (
                        <tr
                          key={cand.id}
                          className={`hover:bg-zinc-50/70 transition-colors ${isChecked ? 'bg-zinc-50/90' : ''}`}
                        >
                          <td className="p-4 text-center">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleSelect(cand.id)}
                              className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => openCandidateDetailPage(cand.id)}
                              className="font-bold text-zinc-900 text-sm hover:underline text-left cursor-pointer"
                            >
                              {cand.full_name}
                            </button>
                            <div className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span className="truncate max-w-[190px]">{cand.email}</span>
                            </div>
                            {cand.phone && (
                              <div className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3 text-zinc-400 shrink-0" />
                                <span>{cand.phone}</span>
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-zinc-800 flex items-center gap-1">
                              <Briefcase className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span className="truncate max-w-[180px]">{cand.position_name || 'Posisi 1s Labs'}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              {getSourceBadge(cand.source)}
                              {getEmailStatusBadge(cand.email_status)}
                            </div>
                          </td>

                          <td className="px-3 py-3.5">
                            <div className="flex flex-col items-start gap-1">
                              {getRecruitmentBadge(cand.recruitment_status)}
                              {cand.latest_interview_status && (
                                <span className="text-[10px] text-zinc-500">
                                  Interview: <strong className="capitalize">{cand.latest_interview_status.replace('_', ' ')}</strong>
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-3 py-3.5">
                            {onbPct > 0 || cand.onboarding_status !== 'not_started' ? (
                              <div className="space-y-1.5 min-w-[165px]">
                                <div className="flex items-center justify-between text-[10px]">
                                  <span className="font-semibold text-zinc-700 capitalize">
                                    {(cand.hr_verification_status || cand.onboarding_status || 'In Progress').replace(/_/g, ' ')}
                                  </span>
                                  <span className="font-bold text-zinc-900">{onbPct}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                                  <div
                                    style={{ width: `${onbPct}%` }}
                                    className={`h-full rounded-full ${onbPct === 100 ? 'bg-emerald-600' : 'bg-zinc-900'}`}
                                  />
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {getDocMiniBadge('NDA', cand.onb_nda_status || cand.nda_status)}
                                  {getDocMiniBadge('SPK', cand.onb_spk_status || cand.spk_status)}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[11px] text-zinc-400">Belum Onboarding</span>
                            )}
                          </td>

                          <td className="px-3 py-3.5 whitespace-nowrap">
                            {cand.active_employee_code ? (
                              <div>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                                  <UserCheck className="w-3 h-3" />
                                  {cand.active_employee_code}
                                </span>
                                <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                                  Active Employee
                                </div>
                              </div>
                            ) : (
                              <span className="text-[11px] text-zinc-400">Kandidat</span>
                            )}
                          </td>

                          <td className="px-3 py-3.5 text-[11px] text-zinc-500 whitespace-nowrap">
                            <div>
                              {new Date(cand.created_at).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </div>
                            <div className="text-[10px] text-zinc-400">Aktif: {formatTimeAgo(cand.last_activity_at)}</div>
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openCandidateDetailPage(cand.id)}
                                className="h-8 px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-900 hover:text-white hover:border-zinc-900 text-zinc-800 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                Rincian
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={e => openRowActionMenu(e, cand)}
                                className={`h-8 w-8 rounded-lg border transition-colors inline-flex items-center justify-center cursor-pointer ${
                                  actionMenuState?.candidate.id === cand.id
                                    ? 'bg-zinc-900 border-zinc-900 text-white'
                                    : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600'
                                }`}
                                title="Aksi Lainnya"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600">
                <span>
                  Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Floating Row Actions Dropdown Menu */}
      {actionMenuState && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            right: `${actionMenuState.right}px`,
            ...(actionMenuState.openUpward
              ? { bottom: `${window.innerHeight - actionMenuState.top}px` }
              : { top: `${actionMenuState.top}px` })
          }}
          className="z-50 w-56 bg-white border border-zinc-200 rounded-xl shadow-lg py-1.5 text-xs animate-in fade-in duration-100"
        >
          <div className="px-3 py-1.5 border-b border-zinc-100 text-[10px] font-bold uppercase tracking-wider text-zinc-400 truncate">
            {actionMenuState.candidate.full_name}
          </div>

          <button
            type="button"
            onClick={() => {
              const target = actionMenuState.candidate;
              setActionMenuState(null);
              handleGenerateOnboardingLinkFromTable(target);
            }}
            className="w-full px-3 py-2 text-left hover:bg-emerald-50 text-emerald-700 font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {ELIGIBLE_ONBOARDING_STATUSES.includes(actionMenuState.candidate.recruitment_status)
                ? 'Kelola Onboarding Link'
                : 'Terima & Buat Link Onboarding'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = actionMenuState.candidate;
              setActionMenuState(null);
              handleOpenBulkEmail([target.id]);
            }}
            className="w-full px-3 py-2 text-left hover:bg-zinc-50 text-zinc-700 font-medium flex items-center gap-2 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>Kirim Email ke Kandidat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = actionMenuState.candidate;
              setActionMenuState(null);
              handleOpenEdit(target);
            }}
            className="w-full px-3 py-2 text-left hover:bg-zinc-50 text-zinc-700 font-medium flex items-center gap-2 cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>Edit Data Kandidat</span>
          </button>

          <div className="my-1 border-t border-zinc-100" />

          <button
            type="button"
            onClick={() => {
              const target = actionMenuState.candidate;
              setActionMenuState(null);
              handleDelete(target);
            }}
            className="w-full px-3 py-2 text-left hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Hapus Kandidat</span>
          </button>
        </div>
      )}

      {/* Add Candidate Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-900 font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Tambah Kandidat Baru</h3>
                  <p className="text-[11px] text-zinc-400">Pendaftaran berkas kandidat ke database HR</p>
                </div>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-zinc-400 hover:text-zinc-700 text-lg leading-none p-1">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Contoh: Sarah Azhari"
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="kandidat@email.com"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+62 812-xxxx-xxxx"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Posisi Dilamar <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.position_id}
                    onChange={e => setFormData({ ...formData, position_id: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="">Pilih Posisi</option>
                    {positions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Sumber Pelamar
                  </label>
                  <select
                    value={formData.source}
                    onChange={e => setFormData({ ...formData, source: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="website">Website Resmi 1s Labs (Careers)</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="projects_co_id">Projects.co.id</option>
                    <option value="job_portal">Job Portal (Glints/Jobstreet)</option>
                    <option value="referral">Rekomendasi / Referral</option>
                    <option value="social_media">Media Sosial 1s Labs</option>
                    <option value="other">Sumber Lainnya</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Domisili</label>
                  <input
                    type="text"
                    value={formData.domicile}
                    onChange={e => setFormData({ ...formData, domicile: e.target.value })}
                    placeholder="Contoh: Bandung"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Informasi Kompensasi</label>
                  <input
                    type="text"
                    value={formData.compensation_info}
                    onChange={e => setFormData({ ...formData, compensation_info: e.target.value })}
                    placeholder="Fee / Gaji..."
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Link CV / Resume</label>
                  <input
                    type="text"
                    value={formData.resume_url}
                    onChange={e => setFormData({ ...formData, resume_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Link LinkedIn / Portofolio</label>
                  <input
                    type="text"
                    value={formData.portfolio_url}
                    onChange={e => setFormData({ ...formData, portfolio_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Catatan Internal HR (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ringkasan kualifikasi atau catatan khusus..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-semibold"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Kandidat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Candidate Modal */}
      {isEditModalOpen && editingCandidate && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-900 font-bold">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Edit Profil Kandidat</h3>
                  <p className="text-[11px] text-zinc-400">{editingCandidate.full_name}</p>
                </div>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-zinc-400 hover:text-zinc-700 text-lg leading-none p-1">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Posisi Dilamar <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.position_id}
                    onChange={e => setFormData({ ...formData, position_id: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    {positions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Sumber Pelamar
                  </label>
                  <select
                    value={formData.source}
                    onChange={e => setFormData({ ...formData, source: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="website">Website (Careers Page)</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="projects_co_id">Projects.co.id</option>
                    <option value="job_portal">Job Portal</option>
                    <option value="referral">Referral</option>
                    <option value="social_media">Social Media</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Hasil Seleksi</label>
                  <input
                    type="text"
                    value={formData.selection_result}
                    onChange={e => setFormData({ ...formData, selection_result: e.target.value })}
                    placeholder="Contoh: Lolos Interview / Direkomendasikan"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Informasi Kompensasi</label>
                  <input
                    type="text"
                    value={formData.compensation_info}
                    onChange={e => setFormData({ ...formData, compensation_info: e.target.value })}
                    placeholder="Contoh: Komisi / Fee Bulanan"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Link CV / Resume</label>
                  <input
                    type="text"
                    value={formData.resume_url}
                    onChange={e => setFormData({ ...formData, resume_url: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Link Portofolio / LinkedIn</label>
                  <input
                    type="text"
                    value={formData.portfolio_url}
                    onChange={e => setFormData({ ...formData, portfolio_url: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Catatan Internal HR
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-semibold"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Perbarui Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Email Modal */}
      {isBulkEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Kirim Email Rekrutmen Resmi (hr@1slabs.my.id)
                </h3>
                <p className="text-xs text-zinc-500">
                  Mengirimkan email individual kepada <strong>{selectedIds.length}</strong> kandidat terpilih.
                </p>
              </div>
              <button onClick={() => setIsBulkEmailModalOpen(false)} className="text-zinc-400 hover:text-zinc-700 text-lg leading-none p-1">
                &times;
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Pilih Template Rekrutmen (Opsional)
                </label>
                <select
                  value={selectedTemplateKey}
                  onChange={e => handleTemplateChange(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                >
                  <option value="">-- Tulis Email Bebas / Kustom --</option>
                  {templates.map(t => (
                    <option key={t.template_key} value={t.template_key}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Subjek Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={e => setEmailSubject(e.target.value)}
                  placeholder="Contoh: Undangan Diskusi Seleksi 1s Labs - {{position_name}}"
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Isi Pesan Email <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Pratinjau Desain Email
                  </button>
                </div>
                <textarea
                  rows={8}
                  required
                  value={emailBody}
                  onChange={e => setEmailBody(e.target.value)}
                  className="w-full text-xs p-3.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs text-zinc-400">
                Sender: <strong className="text-zinc-700">hr@1slabs.my.id</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsBulkEmailModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSendBulkEmail}
                  disabled={isSendingBulk}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-semibold"
                >
                  {isSendingBulk ? 'Mengirimkan...' : 'Kirim Sekarang'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Visual Preview Modal */}
      {isPreviewModalOpen && (() => {
        const sampleCandidate = candidates.find(c => selectedIds.includes(c.id)) || candidates[0];
        const samplePos = sampleCandidate ? (sampleCandidate.position_name || 'Posisi Terkait') : 'Digital Marketing Specialist';
        const sampleSubject = substitutePlaceholders(emailSubject || 'Undangan Seleksi Rekrutmen 1s Labs - {{position_name}}', {
          candidate_name: sampleCandidate?.full_name || 'Kandidat',
          candidate_email: sampleCandidate?.email || 'kandidat@example.com',
          position_name: samplePos,
          company_name: '1s Labs'
        });
        const sampleBody = substitutePlaceholders(emailBody || 'Halo **{{candidate_name}}**,\n\nTerima kasih atas lamaran Anda.', {
          candidate_name: sampleCandidate?.full_name || 'Kandidat',
          candidate_email: sampleCandidate?.email || 'kandidat@example.com',
          position_name: samplePos,
          company_name: '1s Labs'
        });
        const renderedHtml = formatTextToEmailHtml(sampleBody);

        return (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm">
            <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
                <span className="text-xs font-bold text-zinc-800">{sampleSubject}</span>
                <button onClick={() => setIsPreviewModalOpen(false)} className="p-1 text-zinc-400 hover:text-zinc-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1" dangerouslySetInnerHTML={{ __html: renderedHtml }} />
            </div>
          </div>
        );
      })()}
    </div>
  );
};
