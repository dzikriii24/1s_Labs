import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Globe,
  KeyRound,
  UserCog,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Search,
  Lock,
  ExternalLink,
  Download,
  FileSearch,
  History,
  Upload,
  Plus,
  X,
  LogIn,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  AccessAuditLogRecord,
  AccessAuditTableRow,
  DomainSummary,
  EncryptedCredentialRecord,
  LoginEndpointRecord,
  WebsiteAuthorizationRecord,
  WebsiteConnectionRecord,
  WordPressAccountRecord,
} from '../types';
import {
  AuthorizationStatusBadge,
  ConnectionStatusBadge,
  HttpStatusBadge,
  RiskBadge,
} from '../components/Badges';
import { formatDateTime, formatRelativeTime } from '../utils/format';

export const AccessIntelligencePage: React.FC = () => {
  const navigate = useNavigate();

  const [overview, setOverview] = useState<{
    statistics: {
      total_authorized_websites: number;
      detected_login_pages: number;
      verified_website_connections: number;
      managed_wordpress_accounts: number;
      pending_access_verification: number;
      failed_authentication_checks: number;
    };
    recent_verification_activity: AccessAuditLogRecord[];
    website_connections: WebsiteConnectionRecord[];
    recent_account_provisioning: WordPressAccountRecord[];
    security_audit_summaries: any[];
  } | null>(null);

  const [tableRows, setTableRows] = useState<AccessAuditTableRow[]>([]);
  const [domains, setDomains] = useState<DomainSummary[]>([]);
  const [search, setSearch] = useState('');
  const [authStatusFilter, setAuthStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [auditingId, setAuditingId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Authorization Management Modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDomainId, setAuthDomainId] = useState<number>(0);
  const [ownerReference, setOwnerReference] = useState('1sLabs Workspace Owner');
  const [verificationMethod, setVerificationMethod] = useState('DNS TXT');
  const [expiresInDays, setExpiresInDays] = useState(90);
  const [authNotes, setAuthNotes] = useState('');
  const [currentAuthObj, setCurrentAuthObj] = useState<WebsiteAuthorizationRecord | null>(null);
  const [authSaving, setAuthSaving] = useState(false);
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  // Login Endpoints Discovery Modal
  const [loginModalRow, setLoginModalRow] = useState<AccessAuditTableRow | null>(null);
  const [loginEndpoints, setLoginEndpoints] = useState<LoginEndpointRecord[]>([]);
  const [loadingEndpoints, setLoadingEndpoints] = useState(false);

  // Quick Connection Verification Modal
  const [verifyModalRow, setVerifyModalRow] = useState<AccessAuditTableRow | null>(null);
  const [rowCredentials, setRowCredentials] = useState<EncryptedCredentialRecord[]>([]);
  const [selectedCredId, setSelectedCredId] = useState<number>(0);
  const [integrationMethod, setIntegrationMethod] = useState('wp_rest_app_password');
  const [verifyingConn, setVerifyingConn] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (authStatusFilter !== 'all') qs.set('auth_status', authStatusFilter);

      const [ovRes, tblRes, domRes] = await Promise.all([
        apiRequest('/api/access/overview'),
        apiRequest<{ rows: AccessAuditTableRow[] }>(`/api/access/audit/table?${qs.toString()}`),
        apiRequest<{ domains: DomainSummary[] }>('/api/domains?page_size=100'),
      ]);
      setOverview(ovRes);
      setTableRows(tblRes.rows);
      setDomains(domRes.domains);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [authStatusFilter]);

  const openAuthorizationModal = async (domainId?: number) => {
    const targetId = domainId || domains[0]?.id || 0;
    setAuthDomainId(targetId);
    setAuthFeedback(null);
    setCurrentAuthObj(null);
    setAuthModalOpen(true);
    if (targetId) {
      try {
        const res = await apiRequest<{ authorizations: WebsiteAuthorizationRecord[] }>(
          '/api/access/authorization'
        );
        const match = res.authorizations.find((a) => a.domain_id === targetId) || null;
        setCurrentAuthObj(match);
        if (match) {
          setOwnerReference(match.owner_reference);
          setVerificationMethod(match.verification_method);
          setAuthNotes(match.authorization_notes || '');
        }
      } catch {
        // ignore
      }
    }
  };

  const handleSaveAuthorization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authDomainId) return;
    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      const res = await apiRequest<{ authorization: WebsiteAuthorizationRecord; message: string }>(
        '/api/access/authorization',
        {
          method: 'POST',
          body: JSON.stringify({
            domain_id: authDomainId,
            owner_reference: ownerReference,
            verification_method: verificationMethod,
            expires_in_days: expiresInDays,
            authorization_notes: authNotes,
          }),
        }
      );
      setCurrentAuthObj(res.authorization);
      setAuthFeedback(res.message);
      await loadData();
    } catch (err: any) {
      setAuthFeedback(err.message || 'Failed to save authorization.');
    } finally {
      setAuthSaving(false);
    }
  };

  const handleRunVerification = async (
    mode: 'auto' | 'dns_txt' | 'verification_file' | 'admin_approval'
  ) => {
    if (!currentAuthObj) return;
    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      const res = await apiRequest<{
        verified: boolean;
        message: string;
        authorization: WebsiteAuthorizationRecord;
      }>(`/api/access/authorization/${currentAuthObj.id}/verify`, {
        method: 'POST',
        body: JSON.stringify({
          mode,
          expires_in_days: expiresInDays,
          authorization_notes: authNotes,
        }),
      });
      setCurrentAuthObj(res.authorization);
      setAuthFeedback(res.message);
      await loadData();
    } catch (err: any) {
      setAuthFeedback(err.message || 'Verification failed.');
    } finally {
      setAuthSaving(false);
    }
  };

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentAuthObj) return;
    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      const token = localStorage.getItem('wpscout_1slabs_token');
      const form = new FormData();
      form.append('file', file);
      const resp = await fetch(`/api/access/authorization/${currentAuthObj.id}/upload-proof`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.detail || 'Upload failed');
      setCurrentAuthObj(data.authorization);
      setAuthFeedback(data.message);
      await loadData();
    } catch (err: any) {
      setAuthFeedback(err.message || 'Proof upload failed.');
    } finally {
      setAuthSaving(false);
    }
  };

  const handleDownloadVerificationTxt = async () => {
    if (!currentAuthObj) return;
    const token = localStorage.getItem('wpscout_1slabs_token');
    const resp = await fetch(
      `/api/access/authorization/${currentAuthObj.id}/verification-file`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    const blob = await resp.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wpscout-verify.txt';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const openLoginEndpointsModal = async (row: AccessAuditTableRow, forceScan = false) => {
    setLoginModalRow(row);
    setLoadingEndpoints(true);
    setLoginEndpoints([]);
    try {
      const endpoint = forceScan
        ? `/api/access/websites/${row.domain_id}/login-endpoints/scan`
        : `/api/access/websites/${row.domain_id}/login-endpoints`;
      const res = await apiRequest<{ endpoints: LoginEndpointRecord[] }>(endpoint, {
        method: forceScan ? 'POST' : 'GET',
      });
      setLoginEndpoints(res.endpoints);
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Login discovery blocked or failed.' });
      setLoginModalRow(null);
    } finally {
      setLoadingEndpoints(false);
    }
  };

  const openVerifyConnectionModal = async (row: AccessAuditTableRow) => {
    setVerifyModalRow(row);
    setRowCredentials([]);
    setSelectedCredId(0);
    try {
      const res = await apiRequest<{ credentials: EncryptedCredentialRecord[] }>(
        `/api/access/credentials?domain_id=${row.domain_id}`
      );
      setRowCredentials(res.credentials);
      if (res.credentials.length > 0) {
        setSelectedCredId(res.credentials[0].id);
        setIntegrationMethod(
          res.credentials[0].auth_type === 'wordpress_login'
            ? 'wp_cookie_auth'
            : 'wp_rest_app_password'
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModalRow || !selectedCredId) return;
    setVerifyingConn(true);
    try {
      const res = await apiRequest<{ message: string; connection: WebsiteConnectionRecord }>(
        '/api/access/connections/verify',
        {
          method: 'POST',
          body: JSON.stringify({
            domain_id: verifyModalRow.domain_id,
            credential_id: selectedCredId,
            integration_method: integrationMethod,
          }),
        }
      );
      setBanner({
        type: res.connection.connection_status === 'Verified' ? 'success' : 'error',
        text: res.message,
      });
      setVerifyModalRow(null);
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Connection verification failed.' });
    } finally {
      setVerifyingConn(false);
    }
  };

  const handleRunSecurityAudit = async (domainId?: number) => {
    setAuditingId(domainId || -1);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string; results: any[] }>('/api/access/audit', {
        method: 'POST',
        body: JSON.stringify(domainId ? { domain_id: domainId } : {}),
      });
      setBanner({ type: 'success', text: res.message });
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Security exposure audit failed.' });
    } finally {
      setAuditingId(null);
    }
  };

  const stats = overview?.statistics;
  const statCards = [
    {
      label: 'Total Authorized Websites',
      value: stats?.total_authorized_websites ?? 0,
      icon: ShieldCheck,
      cls: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Detected Login Pages',
      value: stats?.detected_login_pages ?? 0,
      icon: LogIn,
      cls: 'text-brand-600 bg-brand-50 border-brand-200',
    },
    {
      label: 'Verified Website Connections',
      value: stats?.verified_website_connections ?? 0,
      icon: CheckCircle2,
      cls: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
      label: 'Managed WordPress Accounts',
      value: stats?.managed_wordpress_accounts ?? 0,
      icon: UserCog,
      cls: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    },
    {
      label: 'Pending Access Verification',
      value: stats?.pending_access_verification ?? 0,
      icon: Clock,
      cls: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      label: 'Failed Authentication Checks',
      value: stats?.failed_authentication_checks ?? 0,
      icon: AlertTriangle,
      cls: 'text-rose-600 bg-rose-50 border-rose-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Ethical Authorization Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authorized Access Governance Only</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            WordPress Access Intelligence &amp; Website Auditing
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
            Manage website ownership verification, inspect public login endpoints, verify authorized
            WordPress REST API connections, provision least-privilege accounts, and audit security
            exposure strictly on websites you own or have explicit client authorization to manage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => openAuthorizationModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Authorize Website</span>
          </button>

          <button
            onClick={() => handleRunSecurityAudit()}
            disabled={auditingId === -1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${auditingId === -1 ? 'animate-spin' : ''}`} />
            <span>Audit Authorized Sites</span>
          </button>

          <button
            onClick={() => navigate('/export?preset=access_audit')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Access Report</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button onClick={() => setBanner(null)} className="p-1 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 6 Dynamic Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`p-2 rounded-xl border shrink-0 ${c.cls}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-3">{c.value}</div>
            </div>
          );
        })}
      </div>

      {/* Section 10: Access Audit Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Access Audit Results</h3>
            <p className="text-xs text-slate-500">
              Centralized authorization, login endpoint, connection verification, and role posture
              matrix (stored passwords are never displayed)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadData();
              }}
              className="relative"
            >
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search domain..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
              />
            </form>

            <select
              value={authStatusFilter}
              onChange={(e) => setAuthStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium"
            >
              <option value="all">All Authorization Statuses</option>
              <option value="Verified Ownership">Verified Ownership</option>
              <option value="Authorized by Client">Authorized by Client</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Authorization Expired">Authorization Expired</option>
              <option value="Not Authorized">Not Authorized</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Website URL</th>
                <th className="py-3 px-3">Login URL</th>
                <th className="py-3 px-3">Authorization Status</th>
                <th className="py-3 px-3">Login Page Status</th>
                <th className="py-3 px-3">Connection Status</th>
                <th className="py-3 px-3">Verified Username</th>
                <th className="py-3 px-3">Account Role</th>
                <th className="py-3 px-3">Last Verified</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {tableRows.map((row) => (
                <tr key={row.domain_id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-slate-900">{row.domain}</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[190px]">
                      {row.website_url}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    {row.login_url ? (
                      <button
                        onClick={() => openLoginEndpointsModal(row, false)}
                        className="font-mono text-[11px] text-brand-600 hover:underline text-left truncate max-w-[180px] block"
                      >
                        {row.login_url}
                      </button>
                    ) : (
                      <button
                        onClick={() => openLoginEndpointsModal(row, true)}
                        className="text-[11px] text-slate-500 hover:text-brand-600 font-medium underline"
                      >
                        Probe Endpoints
                      </button>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <button
                      onClick={() => openAuthorizationModal(row.domain_id)}
                      title="Manage Website Authorization"
                    >
                      <AuthorizationStatusBadge status={row.authorization_status} />
                    </button>
                  </td>

                  <td className="py-3 px-3">
                    <button
                      onClick={() => openLoginEndpointsModal(row, false)}
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] border ${
                        row.login_available
                          ? 'bg-brand-50 text-brand-700 border-brand-200 font-semibold'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {row.login_page_status}
                    </button>
                  </td>

                  <td className="py-3 px-3">
                    <ConnectionStatusBadge status={row.connection_status} />
                  </td>

                  <td className="py-3 px-3 font-mono text-slate-800">
                    {row.verified_username || <span className="text-slate-400">—</span>}
                  </td>

                  <td className="py-3 px-3">
                    {row.account_role ? (
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] font-semibold text-slate-800">
                        {row.account_role}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="py-3 px-3 font-mono text-slate-500">
                    {row.last_verified ? formatRelativeTime(row.last_verified) : 'Never'}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/domains/${row.domain_id}`)}
                        title="View Details"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <FileSearch className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openVerifyConnectionModal(row)}
                        title="Verify Connection"
                        className="p-1.5 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => navigate(`/access/vault?domain_id=${row.domain_id}`)}
                        title="Manage Credentials"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => navigate(`/access/accounts?domain_id=${row.domain_id}`)}
                        title="Manage Accounts"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleRunSecurityAudit(row.domain_id)}
                        disabled={auditingId === row.domain_id}
                        title="Run Security Audit"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <ShieldAlert
                          className={`w-3.5 h-3.5 ${
                            auditingId === row.domain_id ? 'animate-spin text-brand-600' : ''
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => navigate(`/access/history?domain_id=${row.domain_id}`)}
                        title="View Audit History"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && tableRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No websites matched your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4 Operational Dashboard Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Access Verification Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Recent Access Verification Activity</h3>
            <button
              onClick={() => navigate('/access/history')}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              View Full Trail
            </button>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {(overview?.recent_verification_activity || []).map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-slate-900">{log.domain}</span>
                  <span className="mx-1.5 text-slate-300">•</span>
                  <span className="font-medium text-slate-700">{log.action}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.result === 'Success' || log.result === 'Verified'
                        ? 'bg-emerald-50 text-emerald-700'
                        : log.result === 'Denied'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {log.result}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {formatRelativeTime(log.created_at)}
                  </span>
                </div>
              </div>
            ))}
            {(overview?.recent_verification_activity || []).length === 0 && (
              <div className="text-xs text-slate-400 py-4 text-center">No activity logged yet.</div>
            )}
          </div>
        </div>

        {/* Website Connection Status & Security Audit Summaries */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Authorized Security Audit &amp; Connection Summaries
            </h3>
            <button
              onClick={() => navigate('/security')}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Security Insights
            </button>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {(overview?.security_audit_summaries || []).map((sec) => (
              <div
                key={sec.domain_id}
                onClick={() => navigate(`/domains/${sec.domain_id}`)}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs cursor-pointer hover:bg-slate-100/70"
              >
                <div>
                  <div className="font-mono font-semibold text-slate-900">{sec.domain}</div>
                  <div className="text-[11px] text-slate-500">
                    HTTPS: {sec.https_available ? 'Enabled' : 'Disabled'} | WP:{' '}
                    {sec.wp_version || 'Hidden'}
                  </div>
                </div>
                <RiskBadge
                  risk={sec.security_risk}
                  findingsCount={sec.security_findings_count}
                />
              </div>
            ))}
            {(overview?.security_audit_summaries || []).length === 0 && (
              <div className="text-xs text-slate-400 py-4 text-center">
                Authorize a website first to view security audit summaries.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal 1: Website Authorization Management */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Website Ownership &amp; Client Authorization Management
                </h3>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAuthorization} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              {authFeedback && (
                <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-brand-900 font-medium">
                  {authFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Website</label>
                  <select
                    value={authDomainId}
                    onChange={(e) => openAuthorizationModal(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono"
                  >
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.domain}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Verification Method
                  </label>
                  <select
                    value={verificationMethod}
                    onChange={(e) => setVerificationMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="DNS TXT">A. DNS TXT Record Verification</option>
                    <option value="Verification File">B. Verification File Upload</option>
                    <option value="Admin Approval">C. Manual Admin Approval (Client Project)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Owner or Client Reference
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerReference}
                    onChange={(e) => setOwnerReference(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Authorization Validity (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={730}
                    value={expiresInDays}
                    onChange={(e) => setExpiresInDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Authorization Notes / Scope Reference
                </label>
                <input
                  type="text"
                  value={authNotes}
                  onChange={(e) => setAuthNotes(e.target.value)}
                  placeholder="e.g., Signed client maintenance contract #2026-14"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={authSaving}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                >
                  {authSaving ? 'Saving...' : 'Save Authorization Record'}
                </button>
              </div>

              {currentAuthObj && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Current Status:
                    </span>
                    <AuthorizationStatusBadge status={currentAuthObj.verification_status} />
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] space-y-1">
                    <div className="text-slate-400">
                      DNS TXT: <code>_wpscout.{currentAuthObj.domain}</code> &rarr;
                    </div>
                    <div className="text-emerald-400 select-all">
                      wpscout-verification={currentAuthObj.verification_token}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadVerificationTxt}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download wpscout-verify.txt</span>
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Verification File</span>
                      <input type="file" onChange={handleUploadProof} className="hidden" />
                    </label>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => handleRunVerification('dns_txt')}
                      disabled={authSaving}
                      className="px-3.5 py-2 rounded-xl border border-brand-300 bg-brand-50 text-brand-700 font-semibold hover:bg-brand-100"
                    >
                      Verify Live DNS / HTTP File
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunVerification('admin_approval')}
                      disabled={authSaving}
                      className="px-3.5 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                    >
                      Approve Client Authorization
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: WordPress Login Endpoints Discovery */}
      {loginModalRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  WordPress Login Discovery — <span className="font-mono">{loginModalRow.domain}</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Public endpoint availability only — detecting a login page does not imply account access
                </p>
              </div>
              <button
                onClick={() => setLoginModalRow(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {loadingEndpoints ? (
                <div className="py-8 text-center text-slate-500">
                  Probing public login-related endpoints (/wp-login.php, /wp-admin/, /wp-admin/admin-ajax.php)...
                </div>
              ) : (
                <div className="space-y-3">
                  {loginEndpoints.map((ep) => (
                    <div
                      key={ep.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900">{ep.endpoint_path}</span>
                        <div className="flex items-center gap-2">
                          <HttpStatusBadge status={ep.http_status} />
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              ep.is_available
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {ep.is_available ? 'Available' : 'Not Available'}
                          </span>
                        </div>
                      </div>
                      <div className="font-mono text-[11px] text-brand-600 break-all">
                        Login URL: {ep.login_url}
                      </div>
                      {ep.redirect_destination && (
                        <div className="font-mono text-[11px] text-slate-500">
                          Redirect Destination: {ep.redirect_destination}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-500 flex items-center justify-between">
                        <span>HTTPS Status: {ep.https_status ? 'HTTPS Enforced' : 'HTTP'}</span>
                        <span>Checked: {formatDateTime(ep.detected_at)}</span>
                      </div>
                      {ep.markers && ep.markers.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {ep.markers.map((m, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-700"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between pt-2 border-t border-slate-200">
                <button
                  onClick={() => openLoginEndpointsModal(loginModalRow, true)}
                  disabled={loadingEndpoints}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingEndpoints ? 'animate-spin' : ''}`} />
                  <span>Re-probe Endpoints</span>
                </button>
                <button
                  onClick={() => setLoginModalRow(null)}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Authorized Connection Verification */}
      {verifyModalRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                Verify Authorized Connection ({verifyModalRow.domain})
              </h3>
              <button
                onClick={() => setVerifyModalRow(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVerifyConnection} className="p-6 space-y-4 text-xs">
              {rowCredentials.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                  <p>
                    No stored credentials found in the Credential Vault for{' '}
                    <strong>{verifyModalRow.domain}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const dId = verifyModalRow.domain_id;
                      setVerifyModalRow(null);
                      navigate(`/access/vault?domain_id=${dId}`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-brand-600 text-white font-semibold"
                  >
                    Add Credential in Vault
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Select Encrypted Vault Credential
                    </label>
                    <select
                      value={selectedCredId}
                      onChange={(e) => setSelectedCredId(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono"
                    >
                      {rowCredentials.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.username} ({c.account_role}) — {c.auth_type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Official Verification Method
                    </label>
                    <select
                      value={integrationMethod}
                      onChange={(e) => setIntegrationMethod(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="wp_rest_app_password">
                        WordPress REST API + Application Password (Read-Only /users/me)
                      </option>
                      <option value="wp_cookie_auth">
                        Official WordPress Form Cookie Authentication (Single Check)
                      </option>
                    </select>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setVerifyModalRow(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={verifyingConn}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
                    >
                      {verifyingConn ? 'Verifying...' : 'Verify Connection'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

