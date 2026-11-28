import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  CheckCircle2,
  Building2,
  MapPin,
  RefreshCw,
  Archive,
  Power,
  ExternalLink,
  Calendar,
  Globe,
  Eye
} from 'lucide-react';
import Swal from 'sweetalert2';
import { api, HRPosition, HRDepartment } from '../../../../services/api';
import notify from '../../../../lib/notify';

interface HRPositionsTabProps {
  onSelectPositionFilter?: (positionId: number) => void;
}

export const HRPositionsTab: React.FC<HRPositionsTabProps> = ({
  onSelectPositionFilter
}) => {
  const [positions, setPositions] = useState<HRPosition[]>([]);
  const [departments, setDepartments] = useState<HRDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'closed'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState<HRPosition | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    department: 'Digital Marketing',
    category: 'Sales & Marketing',
    employment_type: 'full_time',
    work_arrangement: 'remote',
    location: 'Remote / Bandung',
    description: '',
    responsibilities: '',
    requirements: '',
    benefits: '',
    compensation_info: '',
    application_deadline: '',
    quota: '',
    is_public: true,
    status: 'active'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPositions = async () => {
    setIsLoading(true);
    try {
      const res = await api.hr.getPositions({ status: statusFilter === 'all' ? undefined : statusFilter });
      if (res.success) {
        setPositions(res.positions);
      }
    } catch (err: any) {
      console.warn('Failed to load positions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
  }, [statusFilter]);

  useEffect(() => {
    api.hr.getDepartments().then(res => {
      if (res.success && Array.isArray(res.departments)) {
        setDepartments(res.departments.filter(d => d.is_active !== 0));
      }
    }).catch(() => {});
  }, []);

  const handleOpenAdd = () => {
    setEditingPosition(null);
    setFormData({
      name: '',
      department: departments[0]?.name || 'Digital Marketing',
      category: departments[0]?.name || 'Digital Marketing',
      employment_type: 'full_time',
      work_arrangement: 'remote',
      location: 'Remote / Bandung',
      description: '',
      responsibilities: '',
      requirements: '',
      benefits: '',
      compensation_info: '',
      application_deadline: '',
      quota: '',
      is_public: true,
      status: 'active'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pos: HRPosition) => {
    setEditingPosition(pos);
    setFormData({
      name: pos.name,
      department: pos.department,
      category: pos.category || pos.department || 'Technology & Digital',
      employment_type: pos.employment_type || 'full_time',
      work_arrangement: pos.work_arrangement || 'remote',
      location: pos.location || 'Remote / Bandung',
      description: pos.description || '',
      responsibilities: pos.responsibilities || '',
      requirements: pos.requirements || '',
      benefits: pos.benefits || '',
      compensation_info: pos.compensation_info || '',
      application_deadline: pos.application_deadline ? String(pos.application_deadline).slice(0, 10) : '',
      quota: pos.quota ? String(pos.quota) : '',
      is_public: pos.is_public !== undefined ? Boolean(pos.is_public) : true,
      status: pos.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      notify.error('Job title / nama lowongan wajib diisi.');
      return;
    }
    if (!formData.department.trim()) {
      notify.error('Departemen wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        ...formData,
        quota: formData.quota ? parseInt(formData.quota, 10) : null,
        application_deadline: formData.application_deadline || null
      };

      if (editingPosition) {
        await api.hr.updatePosition(editingPosition.id, payload);
        notify.success('Lowongan pekerjaan berhasil diperbarui!');
      } else {
        await api.hr.createPosition(payload);
        notify.success('Lowongan pekerjaan baru berhasil dipublikasikan!');
      }
      setIsModalOpen(false);
      fetchPositions();
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan data lowongan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (pos: HRPosition) => {
    const newStatus = pos.status === 'active' ? 'inactive' : 'active';
    try {
      await api.hr.togglePositionStatus(pos.id, newStatus);
      notify.success(`Status lowongan ${pos.name} diubah menjadi ${newStatus}.`);
      fetchPositions();
    } catch (err: any) {
      notify.error(err.message || 'Gagal mengubah status lowongan.');
    }
  };

  const handleDelete = async (pos: HRPosition) => {
    const confirm = await Swal.fire({
      title: 'Hapus / Arsipkan Lowongan?',
      text: `Apakah Anda yakin ingin menghapus atau mengarsipkan lowongan "${pos.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#18181b',
      cancelButtonColor: '#71717a',
      confirmButtonText: 'Ya, Lanjutkan',
      cancelButtonText: 'Batal'
    });

    if (confirm.isConfirmed) {
      try {
        const res = await api.hr.deletePosition(pos.id);
        notify.success(res.message || 'Lowongan berhasil dihapus.');
        fetchPositions();
      } catch (err: any) {
        notify.error(err.message || 'Gagal menghapus lowongan.');
      }
    }
  };

  const filteredPositions = positions.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.department.toLowerCase().includes(q) ||
      (p.location && p.location.toLowerCase().includes(q))
    );
  });

  const getEmploymentBadge = (type: string) => {
    switch (type) {
      case 'full_time':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-900 text-white">Full-Time</span>;
      case 'part_time':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Part-Time</span>;
      case 'freelance':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">Freelance</span>;
      case 'contract':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">Contract</span>;
      case 'internship':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">Internship</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 text-zinc-700">{type}</span>;
    }
  };

  const getArrangementBadge = (arr?: string) => {
    switch (arr) {
      case 'hybrid':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-purple-50 text-purple-700 border border-purple-200">Hybrid</span>;
      case 'onsite':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-orange-50 text-orange-700 border border-orange-200">On-Site</span>;
      case 'remote':
      default:
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-sky-50 text-sky-700 border border-sky-200">Remote</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            Careers &amp; Job Vacancy Management
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Kelola lowongan pekerjaan publik yang ditayangkan di halaman <a href="/careers" target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-900 underline">1slabs.my.id/careers</a> beserta kuota, batas waktu, dan rincian posisi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition-colors shadow-2xs"
          >
            <Globe className="w-3.5 h-3.5" />
            Lihat Halaman Careers Publik
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold tracking-wide transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buat Lowongan Baru
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari judul lowongan atau departemen..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs font-medium">
            {(['all', 'active', 'inactive', 'closed'] as const).map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer capitalize ${
                  statusFilter === st ? 'bg-white text-zinc-900 font-semibold shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {st === 'all' ? 'Semua' : st === 'active' ? 'Aktif' : st === 'inactive' ? 'Nonaktif' : 'Ditutup'}
              </button>
            ))}
          </div>

          <button
            onClick={fetchPositions}
            className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 transition-colors shadow-xs cursor-pointer"
            title="Muat ulang"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Positions Table */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-600">
            <thead className="bg-zinc-50/80 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-100">
              <tr>
                <th className="px-5 py-3.5">Job Title / Lowongan</th>
                <th className="px-4 py-3.5">Departemen &amp; Kategori</th>
                <th className="px-4 py-3.5">Tipe &amp; Sistem Kerja</th>
                <th className="px-4 py-3.5">Kuota &amp; Deadline</th>
                <th className="px-4 py-3.5 text-center">Jumlah Pelamar</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-zinc-400" />
                    Memuat daftar lowongan pekerjaan...
                  </td>
                </tr>
              ) : filteredPositions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                    <Briefcase className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    Tidak ada lowongan yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredPositions.map(pos => (
                  <tr key={pos.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-zinc-900 text-sm">{pos.name}</div>
                      {pos.description && (
                        <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5 max-w-xs">
                          {pos.description}
                        </p>
                      )}
                      {pos.compensation_info && (
                        <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {pos.compensation_info}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="text-zinc-800 font-semibold flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                        {pos.department}
                      </div>
                      <span className="text-[10px] text-zinc-400">{pos.category || pos.department}</span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-1">
                        {getEmploymentBadge(pos.employment_type)}
                        {getArrangementBadge(pos.work_arrangement)}
                      </div>
                      <div className="text-[11px] text-zinc-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-zinc-400" />
                        {pos.location || 'Remote'}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-[11px]">
                      <div>
                        <span className="text-zinc-400">Kuota:</span>{' '}
                        <strong className="text-zinc-800">{pos.quota ? `${pos.quota} Orang` : 'Terbuka'}</strong>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-zinc-500">
                        <Calendar className="w-3 h-3 text-zinc-400" />
                        {pos.application_deadline
                          ? new Date(pos.application_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                          : 'Tanpa Batas Waktu'}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => onSelectPositionFilter && onSelectPositionFilter(pos.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-zinc-100 hover:bg-zinc-900 hover:text-white text-zinc-900 text-xs transition-colors cursor-pointer"
                        title="Klik untuk melihat daftar kandidat yang melamar di posisi ini"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {pos.candidates_count || 0} Pelamar
                      </button>
                    </td>

                    <td className="px-4 py-4">
                      {pos.status === 'active' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          <CheckCircle2 className="w-3 h-3" />
                          Aktif
                        </span>
                      ) : pos.status === 'inactive' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200">
                          <Power className="w-3 h-3" />
                          Nonaktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
                          <Archive className="w-3 h-3" />
                          Ditutup
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {onSelectPositionFilter && (
                          <button
                            onClick={() => onSelectPositionFilter(pos.id)}
                            className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 transition-colors cursor-pointer"
                            title="Lihat Pelamar Lowongan Ini"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleStatus(pos)}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-600 transition-colors cursor-pointer"
                          title={pos.status === 'active' ? 'Nonaktifkan Lowongan' : 'Aktifkan Lowongan'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(pos)}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 transition-colors cursor-pointer"
                          title="Edit Lowongan"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(pos)}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:bg-rose-50 hover:text-rose-600 text-zinc-400 transition-colors cursor-pointer"
                          title="Hapus / Arsipkan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Vacancy Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-900 font-bold">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    {editingPosition ? 'Edit Lowongan Pekerjaan (Careers)' : 'Buat Lowongan Pekerjaan Baru'}
                  </h3>
                  <p className="text-[11px] text-zinc-400">Terhubung langsung ke halaman publik 1slabs.my.id/careers &amp; HR Candidates</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 text-lg leading-none p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Job Title / Nama Posisi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contoh: Digital Marketing Specialist"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Departemen <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    {departments.length > 0 ? (
                      <>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.name}>
                            {dept.name} ({dept.code})
                          </option>
                        ))}
                        {!departments.some(d => d.name === formData.department) && formData.department && (
                          <option value={formData.department}>{formData.department}</option>
                        )}
                      </>
                    ) : (
                      <>
                        <option value="Digital Marketing">Digital Marketing</option>
                        <option value="Sales & Business Development">Sales &amp; Business Development</option>
                        <option value="Engineering / Development">Engineering / Development</option>
                        <option value="UI/UX Design">UI/UX Design</option>
                        <option value="IT Support & Infrastructure">IT Support &amp; Infrastructure</option>
                        <option value="Finance & People Operations">Finance &amp; People Operations</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Employment Type</label>
                  <select
                    value={formData.employment_type}
                    onChange={e => setFormData({ ...formData, employment_type: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="full_time">Full-Time</option>
                    <option value="part_time">Part-Time</option>
                    <option value="freelance">Freelance</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Work Arrangement</label>
                  <select
                    value={formData.work_arrangement}
                    onChange={e => setFormData({ ...formData, work_arrangement: e.target.value })}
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
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Remote / Bandung"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Kategori Pekerjaan</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Sales & Marketing"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Kuota Kandidat</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.quota}
                    onChange={e => setFormData({ ...formData, quota: e.target.value })}
                    placeholder="Kosong = Terbuka"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Batas Pendaftaran</label>
                  <input
                    type="date"
                    value={formData.application_deadline}
                    onChange={e => setFormData({ ...formData, application_deadline: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Status Lowongan</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                  >
                    <option value="active">Aktif (Dibuka)</option>
                    <option value="inactive">Nonaktif (Jeda)</option>
                    <option value="closed">Ditutup (Arsip)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Informasi Kompensasi (Opsional)</label>
                <input
                  type="text"
                  value={formData.compensation_info}
                  onChange={e => setFormData({ ...formData, compensation_info: e.target.value })}
                  placeholder="Contoh: Kompetitif + Insentif Performa / Komisi Proyek"
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Job Description (Deskripsi Singkat Peran)</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Gambaran umum peran dan kontribusi di 1sLabs..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Responsibilities (Tanggung Jawab Pekerjaan - Pisahkan dengan baris baru)</label>
                <textarea
                  rows={3}
                  value={formData.responsibilities}
                  onChange={e => setFormData({ ...formData, responsibilities: e.target.value })}
                  placeholder="Merancang kampanye digital...\nMelakukan outreach B2B..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Requirements (Kualifikasi &amp; Persyaratan - Pisahkan dengan baris baru)</label>
                <textarea
                  rows={3}
                  value={formData.requirements}
                  onChange={e => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="Pengalaman minimal 1 tahun...\nMemahami ekosistem produk digital..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Benefits (Keuntungan &amp; Fasilitas - Pisahkan dengan baris baru)</label>
                <textarea
                  rows={2}
                  value={formData.benefits}
                  onChange={e => setFormData({ ...formData, benefits: e.target.value })}
                  placeholder="100% Remote-First & jam kerja fleksibel...\nKompensasi kompetitif..."
                  className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-semibold"
                >
                  {isSubmitting ? 'Menyimpan...' : editingPosition ? 'Simpan Perubahan' : 'Publikasikan Lowongan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
