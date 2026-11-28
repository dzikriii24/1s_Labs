import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Globe,
  Server,
  User,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Calendar,
  Layers,
  Check
} from 'lucide-react';
import {
  api,
  DomainProvisionPlanOption,
  DomainProvisionServiceOption,
  DomainProvisionUserOption
} from '../../../services/api';
import notify from '../../../lib/notify';

interface AddDomainProvisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProvisioned: () => void;
}

type SetupMode = 'hosting_and_domain' | 'attach_existing_service' | 'domain_only';

export const AddDomainProvisionModal: React.FC<AddDomainProvisionModalProps> = ({
  isOpen,
  onClose,
  onProvisioned
}) => {
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [users, setUsers] = useState<DomainProvisionUserOption[]>([]);
  const [plans, setPlans] = useState<DomainProvisionPlanOption[]>([]);
  const [services, setServices] = useState<DomainProvisionServiceOption[]>([]);

  const [userSearch, setUserSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [setupMode, setSetupMode] = useState<SetupMode>('hosting_and_domain');
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

  const [domainKind, setDomainKind] = useState<'subdomain' | 'custom'>('subdomain');
  const [domainInput, setDomainInput] = useState('');
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [domainCheck, setDomainCheck] = useState<{
    available: boolean;
    domain?: string;
    message: string;
  } | null>(null);

  const [durationValue, setDurationValue] = useState<number>(12);
  const [durationUnit, setDurationUnit] = useState<'days' | 'months'>('months');
  const [initialStatus, setInitialStatus] = useState<'active' | 'pending_provisioning'>('active');
  const [priceOverride, setPriceOverride] = useState<string>('0');
  const [adminNotes, setAdminNotes] = useState('');
  const [provisionCpanel, setProvisionCpanel] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);
    setDomainCheck(null);
    const load = async () => {
      setLoadingOptions(true);
      try {
        const res = await api.admin.getDomainProvisionOptions();
        if (res.success) {
          setUsers(res.users || []);
          setPlans(res.plans || []);
          setServices(res.services || []);

          const defaultPlan = (res.plans || []).find(
            (p) => p.plan_type !== 'domain' && p.slug !== 'subdomain-1slabs' && p.slug !== 'free-hosting'
          ) || (res.plans || [])[0];
          if (defaultPlan && !selectedPlanId) {
            setSelectedPlanId(defaultPlan.id);
            applyPlanDurationDefaults(defaultPlan);
          }
        }
      } catch (err: any) {
        setSubmitError(err.message || 'Gagal memuat opsi user & paket hosting.');
      } finally {
        setLoadingOptions(false);
      }
    };
    load();
  }, [isOpen]);

  const applyPlanDurationDefaults = (plan: DomainProvisionPlanOption) => {
    if (plan.slug === 'free-hosting') {
      setDurationValue(14);
      setDurationUnit('days');
    } else if (plan.billing_cycle_months && Number(plan.billing_cycle_months) > 0) {
      setDurationValue(Number(plan.billing_cycle_months));
      setDurationUnit('months');
    } else {
      setDurationValue(12);
      setDurationUnit('months');
    }
  };

  const hostingPlans = useMemo(
    () => plans.filter((p) => p.plan_type !== 'domain' && p.slug !== 'subdomain-1slabs'),
    [plans]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.id).includes(q)
    );
  }, [users, userSearch]);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) || null,
    [users, selectedUserId]
  );

  const userServices = useMemo(
    () => services.filter((s) => s.user_id === selectedUserId),
    [services, selectedUserId]
  );

  useEffect(() => {
    if (setupMode === 'attach_existing_service') {
      if (userServices.length > 0) {
        if (!userServices.some((s) => s.id === selectedServiceId)) {
          setSelectedServiceId(userServices[0].id);
        }
      } else {
        setSelectedServiceId(null);
      }
    }
  }, [selectedUserId, setupMode, userServices]);

  const resolvedFullDomain = useMemo(() => {
    const raw = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .split('/')[0]
      .replace(/\.+$/, '');
    if (!raw) return '';
    if (domainKind === 'subdomain') {
      if (raw.endsWith('.1slabs.my.id')) return raw;
      return `${raw.replace(/[^a-z0-9-]/g, '')}.1slabs.my.id`;
    }
    return raw;
  }, [domainInput, domainKind]);

  useEffect(() => {
    setDomainCheck(null);
  }, [resolvedFullDomain]);

  const handleCheckDomain = async () => {
    if (!resolvedFullDomain) return;
    setCheckingDomain(true);
    setDomainCheck(null);
    try {
      const res = await api.admin.checkAdminDomain(resolvedFullDomain);
      setDomainCheck({
        available: res.available,
        domain: res.domain || resolvedFullDomain,
        message: res.message
      });
    } catch (err: any) {
      setDomainCheck({
        available: false,
        domain: resolvedFullDomain,
        message: err.message || 'Domain tidak valid atau sudah digunakan.'
      });
    } finally {
      setCheckingDomain(false);
    }
  };

  const handleSelectPlan = (planId: number) => {
    setSelectedPlanId(planId);
    const found = hostingPlans.find((p) => p.id === planId);
    if (found) {
      applyPlanDurationDefaults(found);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedUserId) {
      setSubmitError('Pilih user / pelanggan tujuan terlebih dahulu.');
      return;
    }
    if (!resolvedFullDomain || resolvedFullDomain.startsWith('.')) {
      setSubmitError('Masukkan nama domain yang valid.');
      return;
    }
    if (setupMode === 'hosting_and_domain' && !selectedPlanId) {
      setSubmitError('Pilih paket hosting terlebih dahulu.');
      return;
    }
    if (setupMode === 'attach_existing_service' && !selectedServiceId) {
      setSubmitError('User ini belum memiliki layanan hosting atau belum dipilih.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.admin.provisionDomain({
        user_id: selectedUserId,
        domain: resolvedFullDomain,
        setup_mode: setupMode,
        plan_id: setupMode === 'hosting_and_domain' ? selectedPlanId || undefined : undefined,
        existing_service_id:
          setupMode === 'attach_existing_service' ? selectedServiceId || undefined : undefined,
        duration_value: durationValue,
        duration_unit: durationUnit,
        status: initialStatus,
        price_override: Number(priceOverride) || 0,
        admin_notes: adminNotes.trim() || undefined,
        provision_cpanel: provisionCpanel,
        scaffold_files: provisionCpanel,
        send_email: sendEmail
      });

      if (res.success) {
        notify.success(res.message);
        if (res.data?.warnings && res.data.warnings.length > 0) {
          notify.warning(`Catatan server: ${res.data.warnings.join(' | ')}`);
        }
        setDomainInput('');
        setAdminNotes('');
        setDomainCheck(null);
        onProvisioned();
        onClose();
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Gagal melakukan setup domain & hosting.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const formatPrice = (val: string | number) => {
    const num = Number(val) || 0;
    if (num === 0) return 'Gratis';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-zinc-200 rounded-3xl max-w-3xl w-full shadow-2xl my-6 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-zinc-900 text-white">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-zinc-900">
                Setup & Tambah Domain / Hosting ke User
              </h2>
              <p className="text-xs text-zinc-500">
                Berikan paket hosting & domain langsung ke dashboard pelanggan tanpa checkout manual.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 text-xs">
          {loadingOptions ? (
            <div className="py-12 flex flex-col items-center justify-center text-zinc-500 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-700" />
              <span>Memuat daftar pelanggan & paket hosting...</span>
            </div>
          ) : (
            <>
              {submitError && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* STEP 1: PILIH USER */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600" />
                    1. Pilih User (Pelanggan)
                  </label>
                  <span className="text-[11px] text-zinc-400">
                    {users.length} user terdaftar
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Cari nama atau email user..."
                    className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>

                <div className="max-h-40 overflow-y-auto border border-zinc-200 rounded-2xl divide-y divide-zinc-100 bg-white">
                  {filteredUsers.length === 0 ? (
                    <div className="py-6 text-center text-zinc-400">
                      Tidak ditemukan user yang cocok.
                    </div>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSelected = u.id === selectedUserId;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setSelectedUserId(u.id)}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-50 text-zinc-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold truncate">{u.name}</span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                                  isSelected
                                    ? 'bg-white/15 text-zinc-100'
                                    : u.status === 'active'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {u.status}
                              </span>
                            </div>
                            <div
                              className={`text-[11px] font-mono truncate ${
                                isSelected ? 'text-zinc-300' : 'text-zinc-500'
                              }`}
                            >
                              {u.email}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-3">
                            <span
                              className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                                isSelected
                                  ? 'bg-white/15 text-white'
                                  : 'bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {u.services_count} Hosting • {u.domains_count} Domain
                            </span>
                            {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {selectedUser && (
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 flex items-center justify-between text-[11px]">
                    <span>
                      Target: <strong>{selectedUser.name}</strong> ({selectedUser.email})
                    </span>
                    <span className="font-mono">User ID #{selectedUser.id}</span>
                  </div>
                )}
              </div>

              {/* STEP 2: MODE SETUP & PAKET HOSTING */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-purple-600" />
                  2. Pilih Mode Setup & Paket Hosting
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSetupMode('hosting_and_domain')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      setupMode === 'hosting_and_domain'
                        ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                        : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-800'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Hosting + Domain</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-snug ${
                        setupMode === 'hosting_and_domain' ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      Buat paket hosting baru beserta domainnya sekaligus.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupMode('attach_existing_service')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      setupMode === 'attach_existing_service'
                        ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                        : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-800'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Layanan yang Ada</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-snug ${
                        setupMode === 'attach_existing_service' ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      Pasang domain ke paket hosting milik user yang sudah ada.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupMode('domain_only')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      setupMode === 'domain_only'
                        ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                        : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-800'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Domain Saja</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-snug ${
                        setupMode === 'domain_only' ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      Tambahkan domain/subdomain saja tanpa paket hosting baru.
                    </p>
                  </button>
                </div>

                {setupMode === 'hosting_and_domain' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {hostingPlans.map((plan) => {
                      const active = selectedPlanId === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => handleSelectPlan(plan.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                            active
                              ? 'border-purple-600 bg-purple-50/70 ring-1 ring-purple-600'
                              : 'border-zinc-200 bg-zinc-50/50 hover:border-zinc-400'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-zinc-900">{plan.name}</div>
                            <div className="text-[11px] text-zinc-500 mt-0.5">
                              {plan.storage_gb === -1 ? 'Unlimited' : `${plan.storage_gb} GB`} NVMe •{' '}
                              {plan.databases_count === -1 ? 'Unlimited' : plan.databases_count} DB
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-bold text-zinc-900 text-[11px]">
                              {formatPrice(plan.price)}
                            </div>
                            <div className="text-[10px] text-zinc-400">{plan.period}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {setupMode === 'attach_existing_service' && (
                  <div className="pt-1">
                    {!selectedUserId ? (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                        Pilih user di langkah 1 untuk melihat daftar layanan hosting miliknya.
                      </div>
                    ) : userServices.length === 0 ? (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                        User ini belum memiliki layanan hosting aktif. Gunakan mode{' '}
                        <strong>Hosting + Domain</strong> atau <strong>Domain Saja</strong>.
                      </div>
                    ) : (
                      <select
                        value={selectedServiceId || ''}
                        onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      >
                        {userServices.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.service_code} — {s.plan_name} ({s.domain || 'Belum ada domain'}) [{s.status}]
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>

              {/* STEP 3: DOMAIN */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-purple-600" />
                    3. Domain yang Diberikan
                  </label>
                  <div className="inline-flex rounded-lg bg-zinc-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setDomainKind('subdomain')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        domainKind === 'subdomain'
                          ? 'bg-white text-zinc-900 shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      Subdomain .1slabs.my.id
                    </button>
                    <button
                      type="button"
                      onClick={() => setDomainKind('custom')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        domainKind === 'custom'
                          ? 'bg-white text-zinc-900 shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      Custom Domain
                    </button>
                  </div>
                </div>

                <div className="flex items-stretch gap-2">
                  <div className="flex-1 flex items-center bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-zinc-900">
                    <input
                      type="text"
                      value={domainInput}
                      onChange={(e) => setDomainInput(e.target.value)}
                      placeholder={
                        domainKind === 'subdomain'
                          ? 'contoh: tokobudi (akan menjadi tokobudi.1slabs.my.id)'
                          : 'contoh: tokobudi.com atau app.perusahaan.id'
                      }
                      className="flex-1 px-3.5 py-2.5 bg-transparent text-xs font-mono text-zinc-900 placeholder-zinc-400 focus:outline-none"
                    />
                    {domainKind === 'subdomain' && (
                      <span className="px-3 py-2.5 bg-zinc-100 border-l border-zinc-200 text-zinc-600 font-mono text-xs shrink-0">
                        .1slabs.my.id
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckDomain}
                    disabled={!resolvedFullDomain || checkingDomain}
                    className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold border border-zinc-200 transition-colors cursor-pointer disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
                  >
                    {checkingDomain && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Cek Domain</span>
                  </button>
                </div>

                {resolvedFullDomain && (
                  <div className="text-[11px] text-zinc-500 font-mono">
                    Domain akhir: <strong className="text-zinc-900">https://{resolvedFullDomain}</strong> • Root:{' '}
                    <code>/home/u1zh8984/public_html/{resolvedFullDomain}</code>
                  </div>
                )}

                {domainCheck && (
                  <div
                    className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2 text-[11px] font-medium ${
                      domainCheck.available
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {domainCheck.available ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    <span>{domainCheck.message}</span>
                  </div>
                )}
              </div>

              {/* STEP 4: MASA AKTIF & SETUP SERVER */}
              <div className="space-y-3 pt-1 border-t border-zinc-100">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" />
                  4. Masa Aktif, Status & Provisioning Server
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Durasi Masa Aktif
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={durationValue}
                        onChange={(e) => setDurationValue(Math.max(1, Number(e.target.value) || 1))}
                        className="w-20 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      />
                      <select
                        value={durationUnit}
                        onChange={(e) => setDurationUnit(e.target.value as 'days' | 'months')}
                        className="flex-1 px-2.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      >
                        <option value="months">Bulan</option>
                        <option value="days">Hari</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Status Layanan
                    </span>
                    <select
                      value={initialStatus}
                      onChange={(e) =>
                        setInitialStatus(e.target.value as 'active' | 'pending_provisioning')
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    >
                      <option value="active">Langsung Aktif (Active)</option>
                      <option value="pending_provisioning">Pending Provisioning</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Nominal Tercatat (IDR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={priceOverride}
                      onChange={(e) => setPriceOverride(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '14 Hari', v: 14, u: 'days' as const },
                    { label: '1 Bulan', v: 1, u: 'months' as const },
                    { label: '3 Bulan', v: 3, u: 'months' as const },
                    { label: '6 Bulan', v: 6, u: 'months' as const },
                    { label: '1 Tahun', v: 12, u: 'months' as const },
                    { label: '2 Tahun', v: 24, u: 'months' as const }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setDurationValue(preset.v);
                        setDurationUnit(preset.u);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        durationValue === preset.v && durationUnit === preset.u
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-200 bg-zinc-50/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={provisionCpanel}
                      onChange={(e) => setProvisionCpanel(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">
                        Auto-Provision cPanel & Folder Root
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Daftarkan subdomain/addon domain ke cPanel dan siapkan direktori web.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-200 bg-zinc-50/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendEmail}
                      onChange={(e) => setSendEmail(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">
                        Kirim Email Notifikasi ke User
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Informasikan bahwa domain/hosting sudah aktif di portal akun mereka.
                      </div>
                    </div>
                  </label>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                    Catatan Admin (Opsional)
                  </span>
                  <input
                    type="text"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Contoh: Setup paket klien proyek website perusahaan"
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>
              </div>
            </>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || loadingOptions}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses Setup...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan & Aktifkan ke Dashboard User</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

