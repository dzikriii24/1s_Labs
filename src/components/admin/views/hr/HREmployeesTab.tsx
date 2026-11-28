import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  FileText,
  Building2,
  Briefcase,
  Search,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  Download,
  Lock,
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  Award,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Target
} from 'lucide-react';
import Swal from 'sweetalert2';
import { api, HREmployee, HRDepartment, HRContract } from '../../../../services/api';
import { downloadContractAsPdf } from '../../../../utils/pdfExporter';
import notify from '../../../../lib/notify';

interface HREmployeesTabProps {
  initialView?: 'overview' | 'digital_marketing' | 'departments';
  onSelectCandidateForOnboarding?: (candidateId: number) => void;
}

export const HREmployeesTab: React.FC<HREmployeesTabProps> = ({
  initialView = 'overview',
  onSelectCandidateForOnboarding
}) => {
  const [subView, setSubView] = useState<'overview' | 'digital_marketing' | 'departments'>(initialView);
  const [overviewData, setOverviewData] = useState<any>(null);
  const [employees, setEmployees] = useState<HREmployee[]>([]);
  const [departments, setDepartments] = useState<HRDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Selected Employee Detail Drawer
  const [selectedEmpId, setSelectedEmpId] = useState<number | null>(null);
  const [empDetail, setEmpDetail] = useState<any>(null);
  const [revealedSensitive, setRevealedSensitive] = useState<{
    nik_unmasked?: string;
    account_number_unmasked?: string;
  } | null>(null);
  const [isUpdatingEmp, setIsUpdatingEmp] = useState(false);

  // Department Modal
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
    head_name: 'Dzikri Rabbani'
  });

  useEffect(() => {
    setSubView(initialView);
  }, [initialView]);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const [ovRes, empRes, deptRes] = await Promise.all([
        api.hr.getEmployeesOverview(),
        api.hr.getEmployees({
          department: deptFilter === 'all' ? undefined : deptFilter,
          employment_type: typeFilter === 'all' ? undefined : typeFilter,
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: searchQuery.trim() || undefined
        }),
        api.hr.getDepartments()
      ]);

      if (ovRes.success) setOverviewData(ovRes);
      if (empRes.success) setEmployees(empRes.employees || []);
      if (deptRes.success) setDepartments(deptRes.departments || []);
    } catch (err) {
      console.warn('Error loading employee management data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [deptFilter, typeFilter, statusFilter, searchQuery]);

  const loadEmployeeProfile = async (id: number) => {
    setRevealedSensitive(null);
    try {
      const res = await api.hr.getEmployeeDetail(id);
      if (res.success) {
        setEmpDetail(res);
      }
    } catch (err) {
      notify.error('Gagal memuat profil pekerja.');
    }
  };

  useEffect(() => {
    if (selectedEmpId) {
      loadEmployeeProfile(selectedEmpId);
    } else {
      setEmpDetail(null);
    }
  }, [selectedEmpId]);

  const handleRevealSensitive = async (candidateId: number) => {
    try {
      const res = await api.hr.revealCandidateSensitiveData(candidateId);
      if (res.success) {
        setRevealedSensitive(res);
        notify.info('Data sensitif pekerja dibuka (Tercatat pada Audit Log).');
      }
    } catch (err) {
      notify.error('Gagal membuka data sensitif.');
    }
  };

  const handleUpdateEmployeeStatus = async (empId: number, newStatus: string, kpiNotes?: string) => {
    setIsUpdatingEmp(true);
    try {
      const res = await api.hr.updateEmployee(empId, {
        employment_status: newStatus,
        kpi_notes: kpiNotes
      });
      if (res.success) {
        notify.success('Data pekerja berhasil diperbarui.');
        await loadEmployeeProfile(empId);
        fetchAllData();
      }
    } catch (err) {
      notify.error('Gagal memperbarui pekerja.');
    } finally {
      setIsUpdatingEmp(false);
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim() || !deptForm.code.trim()) {
      notify.error('Nama dan kode departemen wajib diisi.');
      return;
    }
    try {
      const res = await api.hr.createDepartment(deptForm);
      if (res.success) {
        notify.success(res.message);
        setIsDeptModalOpen(false);
        setDeptForm({ name: '', code: '', description: '', head_name: 'Dzikri Rabbani' });
        fetchAllData();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menambahkan departemen.');
    }
  };

  const stats = overviewData?.stats || {
    total_employees: 0,
    active_employees: 0,
    pending_onboarding: 0,
    pending_documents: 0,
    upcoming_contract_expiration: 0
  };

  const dmData = overviewData?.digital_marketing || {
    total_members: 0,
    active_members: 0,
    pending_onboarding: 0,
    recently_joined: 0,
    members: [],
    pending_candidates: []
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Sub-Navigation Switcher */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            Employee Management &amp; Department Dashboards
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Pusat pengelolaan pekerja aktif 1sLabs, pengelompokan departemen, kontrak NDA/SPK, serta dashboard khusus Digital Marketing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-zinc-100 p-1.5 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setSubView('overview')}
            className={`px-3.5 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              subView === 'overview' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            All Employees
          </button>
          <button
            onClick={() => setSubView('digital_marketing')}
            className={`px-3.5 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              subView === 'digital_marketing' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            Digital Marketing Dashboard
          </button>
          <button
            onClick={() => setSubView('departments')}
            className={`px-3.5 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              subView === 'departments' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Departments ({departments.length})
          </button>
        </div>
      </div>

      {/* =====================================================================
          VIEW 1: EMPLOYEE OVERVIEW & ALL EMPLOYEES
          ===================================================================== */}
      {subView === 'overview' && (
        <div className="space-y-6">
          {/* 5 Primary Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
              <span className="text-xs font-semibold text-zinc-500">Total Employees</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.total_employees}</div>
              <span className="text-[11px] text-zinc-400">Seluruh pekerja terdaftar</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
              <span className="text-xs font-semibold text-emerald-700">Active Employees</span>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.active_employees}</div>
              <span className="text-[11px] text-zinc-400">Berstatus aktif bekerja</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
              <span className="text-xs font-semibold text-indigo-600">Pending Onboarding</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.pending_onboarding}</div>
              <span className="text-[11px] text-zinc-400">Sedang mengisi onboarding</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
              <span className="text-xs font-semibold text-amber-600">Pending Documents</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.pending_documents}</div>
              <span className="text-[11px] text-zinc-400">Menunggu TTD / verifikasi</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs">
              <span className="text-xs font-semibold text-rose-600">Contract Expiring (30d)</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.upcoming_contract_expiration}</div>
              <span className="text-[11px] text-zinc-400">Kontrak segera berakhir</span>
            </div>
          </div>

          {/* Breakdown Row: By Department & By Employment Type */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  Employees by Department
                </h3>
                <button
                  onClick={() => setSubView('departments')}
                  className="text-xs font-semibold text-zinc-700 hover:underline cursor-pointer"
                >
                  Kelola Departemen &rarr;
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                {(overviewData?.by_department || []).map((d: any) => (
                  <button
                    key={d.id}
                    onClick={() => setDeptFilter(d.department)}
                    className="p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 hover:bg-zinc-100 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-900 text-white">
                        {d.code}
                      </span>
                      <span className="font-extrabold text-sm text-zinc-900">{d.total_count || 0}</span>
                    </div>
                    <div className="font-bold text-zinc-800 truncate mt-1.5">{d.department}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs">
              <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-3">
                Employees by Employment Type
              </h3>
              <div className="space-y-2.5 text-xs">
                {['full_time', 'freelance', 'contract', 'part_time', 'internship'].map(tKey => {
                  const found = (overviewData?.by_employment_type || []).find((x: any) => x.employment_type === tKey);
                  const cnt = Number(found?.count || 0);
                  return (
                    <div key={tKey} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/60">
                      <span className="font-semibold text-zinc-700 capitalize">{tKey.replace('_', '-')}</span>
                      <span className="font-bold text-zinc-900">{cnt} Pekerja</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari Employee ID, nama, email..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
              />
            </div>

            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="p-2 text-xs rounded-xl border border-zinc-200 bg-white font-medium"
            >
              <option value="all">Semua Departemen</option>
              {departments.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="p-2 text-xs rounded-xl border border-zinc-200 bg-white font-medium"
            >
              <option value="all">Semua Tipe Pekerjaan</option>
              <option value="full_time">Full-Time</option>
              <option value="freelance">Freelance</option>
              <option value="contract">Contract</option>
              <option value="part_time">Part-Time</option>
              <option value="internship">Internship</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="p-2 text-xs rounded-xl border border-zinc-200 bg-white font-medium"
            >
              <option value="all">Semua Status Pekerja</option>
              <option value="active">Active</option>
              <option value="probation">Probation</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Employees Table */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-600">
                <thead className="bg-zinc-50/80 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-100">
                  <tr>
                    <th className="px-5 py-3.5">Employee ID &amp; Nama</th>
                    <th className="px-4 py-3.5">Departemen &amp; Posisi</th>
                    <th className="px-4 py-3.5">Tipe &amp; Sistem Kerja</th>
                    <th className="px-4 py-3.5">Tanggal Bergabung</th>
                    <th className="px-4 py-3.5">Dokumen NDA &amp; SPK</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                        <Users className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                        Belum ada pekerja aktif di database pada filter ini. Setujui kandidat yang telah menyelesaikan onboarding pada tab <strong>Document Verification</strong> untuk mengaktifkan pekerja.
                      </td>
                    </tr>
                  ) : (
                    employees.map(emp => (
                      <tr key={emp.id} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="px-5 py-4">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">
                            {emp.employee_id}
                          </span>
                          <div
                            onClick={() => setSelectedEmpId(emp.id)}
                            className="font-bold text-zinc-900 text-sm mt-1 hover:underline cursor-pointer"
                          >
                            {emp.full_name}
                          </div>
                          <div className="text-[11px] text-zinc-400">{emp.email}</div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-bold text-zinc-800">{emp.position_title}</div>
                          <div className="text-[11px] text-zinc-500">{emp.department_name}</div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 text-zinc-800 capitalize">
                            {emp.employment_type.replace('_', '-')}
                          </span>
                          <span className="ml-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 text-sky-700 capitalize">
                            {emp.work_arrangement}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-[11px]">
                          <div className="font-semibold text-zinc-800">
                            {new Date(emp.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          <div className="text-zinc-400">Supervisor: {emp.supervisor_name}</div>
                        </td>

                        <td className="px-4 py-4 text-[11px]">
                          <div className="text-emerald-700 font-semibold">✓ NDA: {emp.nda_number || 'Lengkap'}</div>
                          <div className="text-emerald-700 font-semibold">✓ SPK: {emp.spk_number || 'Lengkap'}</div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                            {emp.employment_status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedEmpId(emp.id)}
                            className="px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-800 font-semibold text-xs cursor-pointer"
                          >
                            Profil Lengkap
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: DIGITAL MARKETING DEDICATED DASHBOARD (PHASE 9.C)
          ===================================================================== */}
      {subView === 'digital_marketing' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-indigo-950 text-white p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase">
                Department Spotlight
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold mt-1">
                Digital Marketing Team &amp; Onboarding Dashboard
              </h3>
              <p className="text-xs text-zinc-300 mt-0.5">
                Monitoring anggota tim Digital Marketing aktif, status kontrak SPK/NDA, kesiapan KPI, serta kandidat Digital Marketing yang sedang tahap onboarding.
              </p>
            </div>
          </div>

          {/* 4 Digital Marketing Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
              <span className="text-xs font-semibold text-zinc-500">Total Digital Marketing Members</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{dmData.total_members}</div>
              <span className="text-[11px] text-zinc-400">Anggota resmi teraktivasi</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
              <span className="text-xs font-semibold text-emerald-700">Active Members</span>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">{dmData.active_members}</div>
              <span className="text-[11px] text-zinc-400">Siap menjalankan campaign &amp; KPI</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
              <span className="text-xs font-semibold text-indigo-600">Pending Onboarding</span>
              <div className="text-2xl font-extrabold text-indigo-600 mt-1">{dmData.pending_onboarding}</div>
              <span className="text-[11px] text-zinc-400">Kandidat lolos dalam proses onboarding</span>
            </div>
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs">
              <span className="text-xs font-semibold text-zinc-500">Recently Joined</span>
              <div className="text-2xl font-extrabold text-zinc-900 mt-1">{dmData.recently_joined}</div>
              <span className="text-[11px] text-zinc-400">Bergabung bulan ini</span>
            </div>
          </div>

          {/* Active Digital Marketing Members */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <h4 className="text-sm font-bold text-zinc-900">
              Daftar Pekerja Aktif – Divisi Digital Marketing ({dmData.members.length})
            </h4>

            {dmData.members.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-zinc-200 text-center text-xs text-zinc-400">
                Belum ada anggota Digital Marketing yang diaktifkan. Kandidat Digital Marketing yang sudah lolos interview dapat Anda buatkan Link Onboarding dan diaktifkan setelah tanda tangan NDA &amp; SPK selesai.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dmData.members.map((member: HREmployee) => (
                  <div
                    key={member.id}
                    onClick={() => setSelectedEmpId(member.id)}
                    className="p-5 rounded-2xl border border-zinc-200 hover:border-zinc-400 bg-zinc-50/50 hover:bg-white transition cursor-pointer space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">
                          {member.employee_id}
                        </span>
                        <h5 className="text-base font-bold text-zinc-900 mt-1">{member.full_name}</h5>
                        <p className="text-xs text-zinc-500">{member.position_title} &bull; {member.email}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                        {member.employment_status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200/60 text-[11px]">
                      <div>
                        <span className="text-zinc-400 block">Employment Type</span>
                        <strong className="capitalize">{member.employment_type.replace('_', '-')}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400 block">Join Date</span>
                        <strong>{new Date(member.start_date).toLocaleDateString('id-ID')}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400 block">Contract &amp; Docs</span>
                        <strong className="text-emerald-700">NDA &amp; SPK Lengkap</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Digital Marketing Candidates Currently in Selection / Onboarding Pipeline */}
          {dmData.pending_candidates && dmData.pending_candidates.length > 0 && (
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <h4 className="text-sm font-bold text-zinc-900">
                Kandidat Digital Marketing dalam Tahap Onboarding &amp; Verifikasi ({dmData.pending_candidates.length})
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-600">
                  <thead className="bg-zinc-50 text-[11px] font-bold text-zinc-500 uppercase border-b border-zinc-100">
                    <tr>
                      <th className="p-3">Nama Kandidat</th>
                      <th className="p-3">Posisi</th>
                      <th className="p-3">Status Seleksi</th>
                      <th className="p-3">Progress Onboarding</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {dmData.pending_candidates.map((c: any) => (
                      <tr key={c.id}>
                        <td className="p-3 font-bold text-zinc-900">
                          {c.full_name}
                          <div className="text-[11px] font-normal text-zinc-400">{c.email}</div>
                        </td>
                        <td className="p-3">{c.position_name}</td>
                        <td className="p-3 capitalize font-semibold">{c.recruitment_status.replace(/_/g, ' ')}</td>
                        <td className="p-3">
                          <span className="font-bold text-zinc-900">{c.completion_percentage || 0}%</span>
                        </td>
                        <td className="p-3 text-right">
                          {onSelectCandidateForOnboarding && (
                            <button
                              onClick={() => onSelectCandidateForOnboarding(c.id)}
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold cursor-pointer"
                            >
                              Buka Rincian &amp; Onboarding
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          VIEW 3: DEPARTMENT-BASED MANAGEMENT (PHASE 9.B)
          ===================================================================== */}
      {subView === 'departments' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">
              Daftar Departemen &amp; Unit Organisasi 1sLabs
            </h3>
            <button
              onClick={() => setIsDeptModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Departemen Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map(dept => (
              <div
                key={dept.id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md font-mono text-xs font-bold bg-zinc-900 text-white">
                      {dept.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-100 text-zinc-800">
                      {dept.employee_count || 0} Pekerja
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-zinc-900">{dept.name}</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {dept.description || 'Unit operasional 1sLabs.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    Lead: <strong className="text-zinc-700">{dept.head_name || 'Dzikri Rabbani'}</strong>
                  </span>
                  <button
                    onClick={() => {
                      setDeptFilter(dept.name);
                      setSubView('overview');
                    }}
                    className="font-semibold text-zinc-900 hover:underline cursor-pointer"
                  >
                    Lihat Anggota &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          EMPLOYEE PROFILE DETAIL DRAWER (PHASE 9.D)
          ===================================================================== */}
      {selectedEmpId && empDetail && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white border-l border-zinc-200 shadow-2xl w-full max-w-2xl h-full flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-6 border-b border-zinc-200 flex items-start justify-between bg-zinc-50/70">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md font-mono text-xs font-bold bg-zinc-900 text-white">
                    {empDetail.employee.employee_id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase">
                    {empDetail.employee.employment_status}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-zinc-900 mt-1">{empDetail.employee.full_name}</h3>
                <p className="text-xs text-zinc-500">
                  {empDetail.employee.position_title} &bull; {empDetail.employee.department_name}
                </p>
              </div>
              <button
                onClick={() => setSelectedEmpId(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Employment Profile Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Email</span>
                  <strong className="text-zinc-900 break-all">{empDetail.employee.email}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Telepon</span>
                  <strong className="text-zinc-900">{empDetail.employee.phone || '-'}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Tipe &amp; Sistem Kerja</span>
                  <strong className="text-zinc-900 capitalize">
                    {empDetail.employee.employment_type.replace('_', '-')} ({empDetail.employee.work_arrangement})
                  </strong>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Tanggal Mulai</span>
                  <strong className="text-zinc-900">{new Date(empDetail.employee.start_date).toLocaleDateString('id-ID')}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Supervisor</span>
                  <strong className="text-zinc-900">{empDetail.employee.supervisor_name}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <span className="text-zinc-400 block text-[10px]">Status Pekerja</span>
                  <select
                    value={empDetail.employee.employment_status}
                    disabled={isUpdatingEmp}
                    onChange={e => handleUpdateEmployeeStatus(empDetail.employee.id, e.target.value)}
                    className="mt-0.5 p-1 rounded border border-zinc-300 bg-white font-bold text-zinc-900"
                  >
                    <option value="active">Active</option>
                    <option value="probation">Probation</option>
                    <option value="on_leave">On Leave</option>
                    <option value="inactive">Inactive</option>
                    <option value="terminated">Terminated</option>
                  </select>
                </div>
              </div>

              {/* Role-Protected Personal & Financial Info */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    Informasi Pribadi &amp; Finansial (Role-Protected)
                  </h4>
                  <button
                    onClick={() => handleRevealSensitive(empDetail.employee.candidate_id)}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-semibold cursor-pointer"
                  >
                    {revealedSensitive ? 'Masking Terbuka' : 'Buka Masking NIK & Rekening'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-1">
                    <div><span className="text-zinc-400">NIK KTP:</span> <strong className="font-mono">{revealedSensitive?.nik_unmasked || empDetail.personal_info?.nik_masked || '-'}</strong></div>
                    <div><span className="text-zinc-400">Alamat KTP:</span> {empDetail.personal_info?.address_ktp || '-'}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70 space-y-1">
                    <div><span className="text-zinc-400">Bank:</span> <strong>{empDetail.bank_info?.bank_name || '-'}</strong></div>
                    <div><span className="text-zinc-400">No. Rekening:</span> <strong className="font-mono">{revealedSensitive?.account_number_unmasked || empDetail.bank_info?.account_number_masked || '-'}</strong></div>
                    <div><span className="text-zinc-400">Atas Nama:</span> <strong>{empDetail.bank_info?.account_holder_name || '-'}</strong></div>
                  </div>
                </div>
              </div>

              {/* Signed NDA & SPK Contracts */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-white space-y-3">
                <h4 className="font-bold text-zinc-900 uppercase tracking-wider">
                  Dokumen Legal Pekerja (NDA &amp; SPK Final)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(empDetail.contracts || []).map((c: HRContract) => (
                    <div key={c.id} className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-zinc-900">{c.doc_type} (v{c.version}.0)</div>
                        <div className="font-mono text-[11px] text-zinc-500">{c.document_number}</div>
                      </div>
                      <button
                        onClick={() => downloadContractAsPdf(c.rendered_html, c.document_number, c.doc_type)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        PDF
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Change & Activity Logs */}
              <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                <h4 className="font-bold text-zinc-900 uppercase tracking-wider">
                  Riwayat Perubahan Status Pekerja
                </h4>
                {(empDetail.activity_logs || []).map((log: any) => (
                  <div key={log.id} className="p-3 rounded-xl bg-white border border-zinc-200/80 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-zinc-900">{log.title}</div>
                      <div className="text-zinc-500 text-[11px]">{log.description}</div>
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Department Modal */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="text-sm font-bold text-zinc-900">Tambah Departemen Baru</h3>
              <button onClick={() => setIsDeptModalOpen(false)} className="text-zinc-400 hover:text-zinc-700">
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateDepartment} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Nama Departemen</label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={e => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="Contoh: Customer Success"
                  className="w-full p-2.5 rounded-xl border border-zinc-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Kode Singkatan (3-4 Huruf)</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={deptForm.code}
                  onChange={e => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
                  placeholder="Contoh: CS"
                  className="w-full p-2.5 rounded-xl border border-zinc-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Kepala Departemen / Supervisor</label>
                <input
                  type="text"
                  value={deptForm.head_name}
                  onChange={e => setDeptForm({ ...deptForm, head_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-zinc-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={deptForm.description}
                  onChange={e => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-zinc-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeptModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 font-semibold text-zinc-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-zinc-900 text-white font-semibold"
                >
                  Simpan Departemen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

