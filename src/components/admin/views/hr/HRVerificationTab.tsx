import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileSignature,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  RefreshCw,
  Eye,
  Download,
  UserCheck,
  XCircle,
  RotateCcw,
  Lock,
  PenTool,
  X,
  ExternalLink,
  FileText,
  Building2,
  Briefcase
} from 'lucide-react';
import Swal from 'sweetalert2';
import { api, HRContract } from '../../../../services/api';
import { SignaturePad } from '../../../ui/SignaturePad';
import { downloadContractAsPdf } from '../../../../utils/pdfExporter';
import notify from '../../../../lib/notify';

export const HRVerificationTab: React.FC = () => {
  const [verifications, setVerifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected candidate for detailed verification drawer
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [revealedSensitive, setRevealedSensitive] = useState<{
    nik_unmasked?: string;
    account_number_unmasked?: string;
  } | null>(null);

  // Review action state
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Contract Preview & PM Sign Modal
  const [activeContract, setActiveContract] = useState<HRContract | null>(null);
  const [pmSignatureData, setPmSignatureData] = useState<string | null>(null);
  const [isSigningPm, setIsSigningPm] = useState(false);

  const fetchVerifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.hr.getVerifications({
        status: statusFilter === 'all' ? undefined : statusFilter
      });
      if (res.success) {
        setVerifications(res.verifications || []);
      }
    } catch (err) {
      console.warn('Failed to load verifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, [statusFilter]);

  const loadCandidateDetail = async (candId: number) => {
    setIsDetailLoading(true);
    setRevealedSensitive(null);
    try {
      const res = await api.hr.getCandidateOnboardingDetail(candId);
      if (res.success) {
        setDetailData(res);
      }
    } catch (err) {
      notify.error('Gagal memuat rincian verifikasi kandidat.');
    } finally {
      setIsDetailLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCandidateId) {
      loadCandidateDetail(selectedCandidateId);
    } else {
      setDetailData(null);
    }
  }, [selectedCandidateId]);

  const handleRevealSensitive = async (candId: number) => {
    try {
      const res = await api.hr.revealCandidateSensitiveData(candId);
      if (res.success) {
        setRevealedSensitive(res);
        notify.info('Masking NIK & No. Rekening dibuka (Tercatat di Audit Log).');
      }
    } catch (err) {
      notify.error('Gagal membuka masking data sensitif.');
    }
  };

  const handlePmSign = async () => {
    if (!activeContract || !pmSignatureData) {
      notify.error('Silakan gambar tanda tangan Project Manager terlebih dahulu.');
      return;
    }
    setIsSigningPm(true);
    try {
      const res = await api.hr.pmSignContract(activeContract.id, {
        signature_image_data: pmSignatureData,
        signer_name: 'Dzikri Rabbani',
        signer_title: 'Project Manager – 1sLabs'
      });
      if (res.success) {
        notify.success(res.message);
        setActiveContract(null);
        setPmSignatureData(null);
        if (selectedCandidateId) {
          await loadCandidateDetail(selectedCandidateId);
        }
        fetchVerifications();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan tanda tangan Project Manager.');
    } finally {
      setIsSigningPm(false);
    }
  };

  const handleReviewAction = async (
    candidateId: number,
    action: 'approve' | 'request_revision' | 'reject'
  ) => {
    if (action === 'request_revision' && !reviewNotes.trim()) {
      notify.error('Harap isi catatan bagian yang perlu direvisi oleh kandidat pada kolom catatan di bawah.');
      return;
    }

    const titleMap = {
      approve: 'Setujui & Aktifkan Sebagai Pekerja Resmi?',
      request_revision: 'Kirim Permintaan Revisi ke Kandidat?',
      reject: 'Tolak Berkas Onboarding Kandidat?'
    };

    const textMap = {
      approve:
        'Kandidat akan resmi diaktifkan sebagai pekerja 1sLabs, diberikan Employee ID unik, dan dimasukkan ke Employee Dashboard.',
      request_revision:
        'Kandidat akan menerima notifikasi email berisi catatan revisi Anda dan dapat membuka kembali bagian onboarding yang perlu diperbaiki.',
      reject: 'Proses onboarding kandidat ini akan dihentikan dan link dinonaktifkan.'
    };

    const confirm = await Swal.fire({
      title: titleMap[action],
      text: textMap[action],
      icon: action === 'approve' ? 'question' : 'warning',
      showCancelButton: true,
      confirmButtonColor: action === 'approve' ? '#059669' : action === 'request_revision' ? '#d97706' : '#e11d48',
      confirmButtonText:
        action === 'approve' ? 'Ya, Approve & Aktifkan Pekerja' : action === 'request_revision' ? 'Kirim Permintaan Revisi' : 'Ya, Tolak',
      cancelButtonText: 'Batal'
    });

    if (!confirm.isConfirmed) return;

    setIsSubmittingReview(true);
    try {
      const res = await api.hr.reviewVerification(candidateId, {
        action,
        notes: reviewNotes.trim() || undefined
      });
      if (res.success) {
        notify.success(res.message);
        setReviewNotes('');
        await loadCandidateDetail(candidateId);
        fetchVerifications();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal memproses verifikasi HR.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const filteredItems = verifications.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.full_name && item.full_name.toLowerCase().includes(q)) ||
      (item.email && item.email.toLowerCase().includes(q)) ||
      (item.job_title && item.job_title.toLowerCase().includes(q))
    );
  });

  const pendingVerificationCount = verifications.filter(
    v => v.hr_verification_status === 'pending' && v.administration_status === 'submitted'
  ).length;
  const pendingPmSignCount = verifications.filter(
    v => v.candidate_signature_status === 'signed' && v.pm_signature_status !== 'signed'
  ).length;
  const revisionCount = verifications.filter(v => v.hr_verification_status === 'revision_requested').length;
  const approvedCount = verifications.filter(v => v.hr_verification_status === 'approved').length;

  const getVerificationBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Approved &amp; Active</span>;
      case 'revision_requested':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">Revision Requested</span>;
      case 'rejected':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">Rejected</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Pending Verification</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            HR Document Verification, PM Signature &amp; Employee Activation
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Periksa kelengkapan administrasi kandidat, tandatangani dokumen NDA &amp; SPK sebagai Project Manager (<strong>Dzikri Rabbani</strong>), dan aktifkan kandidat menjadi pekerja resmi 1sLabs.
          </p>
        </div>

        <button
          onClick={fetchVerifications}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Muat Ulang Data
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span>Menunggu Verifikasi HR</span>
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 mt-2">{pendingVerificationCount}</div>
          <span className="text-[11px] text-zinc-400">Siap direview admin</span>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span>Menunggu TTD Project Manager</span>
            <PenTool className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 mt-2">{pendingPmSignCount}</div>
          <span className="text-[11px] text-zinc-400">Kandidat sudah TTD NDA &amp; SPK</span>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span>Menunggu Revisi Kandidat</span>
            <RotateCcw className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 mt-2">{revisionCount}</div>
          <span className="text-[11px] text-zinc-400">Sedang diperbaiki kandidat</span>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span>Disetujui &amp; Diaktifkan</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 mt-2">{approvedCount}</div>
          <span className="text-[11px] text-zinc-400">Resmi menjadi pekerja</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari nama kandidat, email, posisi..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
          />
        </div>

        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs font-medium">
          {[
            { key: 'all', label: 'Semua Onboarding' },
            { key: 'pending', label: 'Pending Review' },
            { key: 'revision_requested', label: 'Revision Requested' },
            { key: 'approved', label: 'Approved' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-white text-zinc-900 font-semibold shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Table */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-600">
            <thead className="bg-zinc-50/80 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-100">
              <tr>
                <th className="px-5 py-3.5">Kandidat</th>
                <th className="px-4 py-3.5">Posisi &amp; Departemen</th>
                <th className="px-4 py-3.5">Kelengkapan Administrasi</th>
                <th className="px-4 py-3.5">Status NDA &amp; SPK</th>
                <th className="px-4 py-3.5">Tanda Tangan</th>
                <th className="px-4 py-3.5">Status Verifikasi</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Memuat antrean verifikasi onboarding...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                    <ShieldCheck className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    Belum ada data onboarding pada filter ini.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-zinc-900 text-sm">{item.full_name}</div>
                      <div className="text-[11px] text-zinc-500">{item.email}</div>
                      {item.active_employee_code && (
                        <span className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.active_employee_code}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="font-semibold text-zinc-800">{item.job_title || item.position_name || '-'}</div>
                      <div className="text-[11px] text-zinc-400">{item.assigned_department || item.department || '-'}</div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${item.completion_percentage || 0}%` }}
                            className="h-full bg-zinc-900 rounded-full"
                          />
                        </div>
                        <span className="font-bold text-zinc-900">{item.completion_percentage || 0}%</span>
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-1">
                        NIK: <span className="font-mono">{item.nik_masked || 'Belum diisi'}</span> &bull; Bank: {item.bank_name || '-'}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <span className="block text-[11px]">
                          <strong>NDA:</strong>{' '}
                          <span className="capitalize">{(item.nda_status || 'draft').replace(/_/g, ' ')}</span>
                        </span>
                        <span className="block text-[11px]">
                          <strong>SPK:</strong>{' '}
                          <span className="capitalize">{(item.spk_status || 'draft').replace(/_/g, ' ')}</span>
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-[11px]">
                      <div>
                        Kandidat:{' '}
                        {item.candidate_signature_status === 'signed' ? (
                          <strong className="text-emerald-700">✓ Signed</strong>
                        ) : (
                          <span className="text-amber-600">Pending</span>
                        )}
                      </div>
                      <div className="mt-0.5">
                        PM (Dzikri):{' '}
                        {item.pm_signature_status === 'signed' ? (
                          <strong className="text-emerald-700">✓ Signed</strong>
                        ) : (
                          <span className="text-amber-600 font-semibold">Pending TTD PM</span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {getVerificationBadge(item.hr_verification_status)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedCandidateId(item.candidate_id)}
                        className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Periksa &amp; Verifikasi
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =====================================================================
          DETAILED HR VERIFICATION, PM SIGNATURE & ACTIVATION DRAWER
          ===================================================================== */}
      {selectedCandidateId && detailData && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white border-l border-zinc-200 shadow-2xl w-full max-w-3xl h-full flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/70">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold">
                  HR Verification &amp; Employee Activation Panel
                </span>
                <h3 className="text-lg font-bold text-zinc-900">
                  {detailData.personal_info?.full_name_ktp || 'Verifikasi Onboarding Kandidat'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCandidateId(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Personal & Banking Information Review */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    1. Pemeriksaan Identitas Pribadi &amp; Rekening Bank
                  </h4>
                  <button
                    onClick={() => handleRevealSensitive(selectedCandidateId)}
                    className="px-3 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-800 cursor-pointer"
                  >
                    {revealedSensitive ? 'Masking Terbuka (Audit Logged)' : 'Buka Masking NIK & Rekening'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-1.5">
                    <div className="font-bold text-zinc-900 mb-1">Data Identitas (KTP)</div>
                    <div><span className="text-zinc-400">Nama Lengkap KTP:</span> <strong>{detailData.personal_info?.full_name_ktp || '-'}</strong></div>
                    <div>
                      <span className="text-zinc-400">NIK (16 Digit):</span>{' '}
                      <strong className="font-mono text-zinc-900">
                        {revealedSensitive?.nik_unmasked || detailData.personal_info?.nik_masked || 'Belum diisi'}
                      </strong>
                    </div>
                    <div><span className="text-zinc-400">Alamat KTP:</span> {detailData.personal_info?.address_ktp || '-'}</div>
                    <div><span className="text-zinc-400">Email &amp; Telepon:</span> {detailData.personal_info?.personal_email || '-'} / {detailData.personal_info?.phone || '-'}</div>
                    <div><span className="text-zinc-400">Kontak Darurat:</span> {detailData.personal_info?.emergency_contact_name || '-'} ({detailData.personal_info?.emergency_contact_phone || '-'})</div>
                  </div>

                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-1.5">
                    <div className="font-bold text-zinc-900 mb-1">Data Rekening &amp; Pekerjaan</div>
                    <div><span className="text-zinc-400">Nama Bank:</span> <strong>{detailData.bank_info?.bank_name || 'Belum diisi'}</strong></div>
                    <div>
                      <span className="text-zinc-400">Nomor Rekening:</span>{' '}
                      <strong className="font-mono text-zinc-900">
                        {revealedSensitive?.account_number_unmasked || detailData.bank_info?.account_number_masked || '-'}
                      </strong>
                    </div>
                    <div><span className="text-zinc-400">Pemilik Rekening:</span> <strong>{detailData.bank_info?.account_holder_name || '-'}</strong></div>
                    <div className="pt-2 border-t border-zinc-200/70">
                      <span className="text-zinc-400">Posisi &amp; Departemen:</span>{' '}
                      <strong>{detailData.employment_info?.job_title} ({detailData.employment_info?.department})</strong>
                    </div>
                    <div><span className="text-zinc-400">Kompensasi SPK:</span> <strong>{detailData.employment_info?.compensation_amount || '-'}</strong></div>
                  </div>
                </div>

                {detailData.employment_info?.candidate_correction_notes && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Catatan Koreksi dari Kandidat:</strong> {detailData.employment_info.candidate_correction_notes}
                  </div>
                )}
              </div>

              {/* 2. NDA & SPK Documents & Project Manager Signature */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileSignature className="w-4 h-4 text-zinc-900" />
                  2. Dokumen NDA &amp; SPK serta Tanda Tangan Project Manager (Dzikri Rabbani)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(detailData.contracts || []).map((contract: HRContract) => (
                    <div key={contract.id} className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/70 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-zinc-900 text-white">
                            {contract.doc_type} (v{contract.version}.0)
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-zinc-200">
                            {contract.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="font-mono text-xs font-bold text-zinc-900">{contract.document_number}</div>
                        <div className="text-[11px] text-zinc-600 space-y-0.5 pt-1">
                          <div>
                            TTD Kandidat:{' '}
                            {contract.candidate_signed_at ? (
                              <strong className="text-emerald-700">✓ {new Date(contract.candidate_signed_at).toLocaleString('id-ID')}</strong>
                            ) : (
                              <span className="text-rose-600 font-semibold">Belum Ditandatangani</span>
                            )}
                          </div>
                          <div>
                            TTD Project Manager:{' '}
                            {contract.pm_signed_at ? (
                              <strong className="text-emerald-700">✓ {new Date(contract.pm_signed_at).toLocaleString('id-ID')}</strong>
                            ) : (
                              <span className="text-amber-600 font-bold">Menunggu TTD Dzikri Rabbani</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/70">
                        <button
                          onClick={() => {
                            setActiveContract(contract);
                            setPmSignatureData(null);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <PenTool className="w-3.5 h-3.5" />
                          {contract.pm_signed_at ? 'Preview & Audit' : 'Buka & TTD PM'}
                        </button>
                        <button
                          onClick={() => downloadContractAsPdf(contract.rendered_html, contract.document_number, contract.doc_type)}
                          className="py-2 px-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. HR Review & Employee Activation Actions */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-4">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  3. Keputusan Verifikasi HR &amp; Aktivasi Pekerja
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Catatan Verifikasi / Instruksi Revisi (Wajib diisi jika meminta revisi)
                  </label>
                  <textarea
                    rows={3}
                    value={reviewNotes}
                    onChange={e => setReviewNotes(e.target.value)}
                    placeholder="Contoh: Mohon perbaiki alamat sesuai KTP atau lengkapi nomor rekening bank..."
                    className="w-full text-xs p-3 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isSubmittingReview}
                      onClick={() => handleReviewAction(selectedCandidateId, 'request_revision')}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Request Revision
                    </button>

                    <button
                      type="button"
                      disabled={isSubmittingReview}
                      onClick={() => handleReviewAction(selectedCandidateId, 'reject')}
                      className="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject with Reason
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isSubmittingReview}
                    onClick={() => handleReviewAction(selectedCandidateId, 'approve')}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    Approve &amp; Activate as Employee
                  </button>
                </div>
              </div>

              {/* 4. Audit & Verification History */}
              {detailData.audit_logs && detailData.audit_logs.length > 0 && (
                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    Jejak Audit Dokumen &amp; Tanda Tangan (Audit Trail)
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                    {detailData.audit_logs.map((log: any) => (
                      <div key={log.id} className="p-2.5 rounded-xl bg-white border border-zinc-200/80 flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-[11px] text-zinc-900">{log.action}</span>
                          <p className="text-zinc-600 text-[11px] mt-0.5">{log.details}</p>
                          <span className="text-[10px] text-zinc-400">Oleh: {log.actor_name} ({log.actor_role})</span>
                        </div>
                        <span className="text-[10px] text-zinc-400 shrink-0">
                          {new Date(log.created_at).toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Project Manager Signature & Document Preview Modal */}
      {activeContract && (
        <div className="fixed inset-0 z-60 bg-zinc-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  Pemeriksaan &amp; Tanda Tangan Project Manager – {activeContract.doc_type}
                </h3>
                <p className="text-xs font-mono text-zinc-500">{activeContract.document_number}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadContractAsPdf(activeContract.rendered_html, activeContract.document_number, activeContract.doc_type)}
                  className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  onClick={() => setActiveContract(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-zinc-100 space-y-6">
              <div
                className="bg-white rounded-2xl shadow-sm overflow-hidden"
                dangerouslySetInnerHTML={{ __html: activeContract.rendered_html }}
              />

              <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">
                    Tanda Tangan Digital Project Manager (Dzikri Rabbani)
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Jabatan: <strong>Project Manager – 1s Labs</strong>
                  </p>
                </div>

                <SignaturePad
                  key={`pm-sig-ver-${activeContract.id}`}
                  onChange={setPmSignatureData}
                  label="Gambar Tanda Tangan Project Manager (Dzikri Rabbani)"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveContract(null)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handlePmSign}
                    disabled={!pmSignatureData || isSigningPm}
                    className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-bold cursor-pointer"
                  >
                    {isSigningPm ? 'Menyimpan...' : 'Setujui & Tandatangani Dokumen'}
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

