import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  KeyRound,
  Lock,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { AuthorizationStatusBadge, ConnectionStatusBadge } from '../components/Badges';
import {
  AccessAuditTableRow,
  WebsiteConnectionRecord,
  WordPressAccountRecord,
} from '../types';
import { formatDateTime } from '../utils/format';

const WP_ROLES = [
  { value: 'subscriber', label: 'Subscriber (Least Privilege Default)' },
  { value: 'contributor', label: 'Contributor' },
  { value: 'author', label: 'Author' },
  { value: 'editor', label: 'Editor' },
  { value: 'administrator', label: 'Administrator (High Privilege)' },
];

export const AccountManagementPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDomainId = Number(searchParams.get('domain_id') || 0);

  const [siteRows, setSiteRows] = useState<AccessAuditTableRow[]>([]);
  const [selectedDomainId, setSelectedDomainId] = useState<number>(initialDomainId);
  const [connections, setConnections] = useState<WebsiteConnectionRecord[]>([]);
  const [accounts, setAccounts] = useState<WordPressAccountRecord[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Provisioning modal / form state
  const [showProvisionModal, setShowProvisionModal] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [requestedRole, setRequestedRole] = useState('subscriber');
  const [description, setDescription] = useState('');
  const [connectionId, setConnectionId] = useState<number | ''>('');
  const [confirmCreation, setConfirmCreation] = useState(false);
  const [confirmAdminPrivilege, setConfirmAdminPrivilege] = useState(false);
  const [provisioning, setProvisioning] = useState(false);

  // One-time revealed password banner after provisioning
  const [provisionedSecret, setProvisionedSecret] = useState<{
    username: string;
    role: string;
    domain: string;
    oneTimePassword: string;
  } | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Handover creation state from provisioned one-time password
  const [showHandoverForm, setShowHandoverForm] = useState(false);
  const [recipientLabel, setRecipientLabel] = useState('');
  const [expiresInMinutes, setExpiresInMinutes] = useState(60);
  const [maxViews, setMaxViews] = useState(1);
  const [currentPasswordForHandover, setCurrentPasswordForHandover] = useState('');
  const [creatingHandover, setCreatingHandover] = useState(false);
  const [handoverResult, setHandoverResult] = useState<{
    handover_token: string;
    expires_at: string;
    max_views: number;
    recipient_label: string;
  } | null>(null);

  // Role edit modal state
  const [editingAccount, setEditingAccount] = useState<WordPressAccountRecord | null>(null);
  const [newRole, setNewRole] = useState('subscriber');
  const [confirmRoleAdmin, setConfirmRoleAdmin] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);

  const selectedSite = useMemo(
    () => siteRows.find((r) => r.domain_id === selectedDomainId) || null,
    [siteRows, selectedDomainId]
  );

  const isAuthorizedSite = useMemo(() => {
    if (!selectedSite) return false;
    return (
      selectedSite.authorization_status === 'Verified Ownership' ||
      selectedSite.authorization_status === 'Authorized by Client'
    );
  }, [selectedSite]);

  const loadSites = async () => {
    setLoadingSites(true);
    try {
      const res = await apiRequest<{ rows: AccessAuditTableRow[] }>('/api/access/audit/table');
      const rows = res.rows || [];
      setSiteRows(rows);
      if (rows.length > 0) {
        const exists = rows.some((r) => r.domain_id === selectedDomainId);
        if (!selectedDomainId || !exists) {
          const preferred =
            rows.find(
              (r) =>
                r.authorization_status === 'Verified Ownership' ||
                r.authorization_status === 'Authorized by Client'
            ) || rows[0];
          setSelectedDomainId(preferred.domain_id);
          setSearchParams({ domain_id: String(preferred.domain_id) }, { replace: true });
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load websites.');
    } finally {
      setLoadingSites(false);
    }
  };

  const loadDomainDetails = async (domainId: number, sync = false) => {
    if (!domainId) return;
    if (sync) setSyncing(true);
    else setLoadingAccounts(true);
    setErrorMsg(null);
    setSyncError(null);
    try {
      const [connRes, accRes] = await Promise.all([
        apiRequest<{ connections: WebsiteConnectionRecord[] }>(
          `/api/access/connections?domain_id=${domainId}`
        ),
        apiRequest<{
          domain_id: number;
          domain: string;
          sync_error: string | null;
          accounts: WordPressAccountRecord[];
        }>(`/api/access/websites/${domainId}/accounts?sync=${sync ? 'true' : 'false'}`),
      ]);
      const conns = connRes.connections || [];
      setConnections(conns);
      if (conns.length > 0) {
        setConnectionId(conns[0].id);
      }
      setAccounts(accRes.accounts || []);
      setSyncError(accRes.sync_error || null);
      if (sync && !accRes.sync_error) {
        setSuccessMsg(`Synchronized WordPress accounts for ${accRes.domain}.`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load account records.');
    } finally {
      setLoadingAccounts(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadSites();
  }, []);

  useEffect(() => {
    if (selectedDomainId) {
      setConnectionId('');
      loadDomainDetails(selectedDomainId, false);
    }
  }, [selectedDomainId]);

  const handleDomainSelect = (id: number) => {
    setSelectedDomainId(id);
    setSearchParams({ domain_id: String(id) }, { replace: true });
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const resetProvisionForm = () => {
    setUsername('');
    setEmail('');
    setDisplayName('');
    setRequestedRole('subscriber');
    setDescription('');
    setConfirmCreation(false);
    setConfirmAdminPrivilege(false);
  };

  const handleProvisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDomainId) return;
    setProvisioning(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await apiRequest<{
        message: string;
        account: WordPressAccountRecord;
        one_time_password: string;
      }>(`/api/access/websites/${selectedDomainId}/accounts`, {
        method: 'POST',
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          display_name: displayName.trim() || username.trim(),
          requested_role: requestedRole,
          description: description.trim() || undefined,
          connection_id: connectionId === '' ? undefined : Number(connectionId),
          confirm_creation: confirmCreation,
          confirm_admin_privilege: confirmAdminPrivilege,
        }),
      });
      setProvisionedSecret({
        username: res.account.username,
        role: res.account.role,
        domain: selectedSite?.domain || '',
        oneTimePassword: res.one_time_password,
      });
      setHandoverResult(null);
      setShowHandoverForm(false);
      setCurrentPasswordForHandover('');
      setShowProvisionModal(false);
      resetProvisionForm();
      setSuccessMsg(res.message);
      await loadDomainDetails(selectedDomainId, false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Account provisioning failed.');
    } finally {
      setProvisioning(false);
    }
  };

  const handleCopyOneTimePassword = async () => {
    if (!provisionedSecret) return;
    await navigator.clipboard.writeText(provisionedSecret.oneTimePassword);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleCreateHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provisionedSecret || !selectedDomainId) return;
    setCreatingHandover(true);
    setErrorMsg(null);
    try {
      const qs = new URLSearchParams({
        username: provisionedSecret.username,
        role: provisionedSecret.role,
      });
      const res = await apiRequest<{
        handover_token: string;
        expires_at: string;
        max_views: number;
        recipient_label: string;
      }>(`/api/access/websites/${selectedDomainId}/accounts/handover?${qs.toString()}`, {
        method: 'POST',
        body: JSON.stringify({
          recipient_label: recipientLabel.trim(),
          expires_in_minutes: expiresInMinutes,
          max_views: maxViews,
          current_password: currentPasswordForHandover,
          one_time_secret: provisionedSecret.oneTimePassword,
        }),
      });
      setHandoverResult(res);
      setCurrentPasswordForHandover('');
      setShowHandoverForm(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to package secure handover.');
    } finally {
      setCreatingHandover(false);
    }
  };

  const handleRoleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDomainId || !editingAccount) return;
    setUpdatingRole(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await apiRequest<{
        message: string;
        account: WordPressAccountRecord;
      }>(`/api/access/websites/${selectedDomainId}/accounts/${editingAccount.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          role: newRole,
          confirm_admin_privilege: confirmRoleAdmin,
        }),
      });
      setSuccessMsg(res.message);
      setEditingAccount(null);
      setConfirmRoleAdmin(false);
      await loadDomainDetails(selectedDomainId, false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update WordPress role.');
    } finally {
      setUpdatingRole(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">WordPress Account Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Audit synchronized WordPress accounts, manage least-privilege roles, and provision authorized accounts with one-time CSPRNG credentials.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => selectedDomainId && loadDomainDetails(selectedDomainId, true)}
            disabled={!selectedDomainId || !isAuthorizedSite || syncing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing REST Users...' : 'Sync Users from WordPress'}</span>
          </button>
          <button
            onClick={() => {
              resetProvisionForm();
              setShowProvisionModal(true);
            }}
            disabled={!selectedDomainId || !isAuthorizedSite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-50 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Provision Account</span>
          </button>
        </div>
      </div>

      {/* Site selector & Authorization Gate Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Website
            </label>
            <select
              value={selectedDomainId || ''}
              onChange={(e) => handleDomainSelect(Number(e.target.value))}
              disabled={loadingSites}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {siteRows.length === 0 && <option value="">No domains discovered yet</option>}
              {siteRows.map((row) => (
                <option key={row.domain_id} value={row.domain_id}>
                  {row.domain} — {row.authorization_status}
                </option>
              ))}
            </select>
          </div>
          {selectedSite && (
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
              <AuthorizationStatusBadge status={selectedSite.authorization_status} />
              <ConnectionStatusBadge status={selectedSite.connection_status} />
              <Link
                to={`/access/history?domain_id=${selectedSite.domain_id}`}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
              >
                <span>Audit Trail</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>

        {selectedSite && !isAuthorizedSite && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Authorization Required Before Syncing or Provisioning Accounts</p>
                <p className="text-amber-800 mt-0.5">
                  Status is currently <strong>{selectedSite.authorization_status}</strong>. Verify website ownership via DNS TXT, verification file, or administrator approval in Access Intelligence first.
                </p>
              </div>
            </div>
            <Link
              to="/access"
              className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 shrink-0 text-center"
            >
              Verify Ownership
            </Link>
          </div>
        )}

        {isAuthorizedSite && connections.length === 0 && (
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-blue-900">
            <div className="flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">No Verified WordPress REST API Connection Linked</p>
                <p className="text-blue-800 mt-0.5">
                  Store an authorized WordPress username + Application Password in the Credential Vault and run Connection Verification to enable live account sync and remote provisioning.
                </p>
              </div>
            </div>
            <Link
              to={`/access/vault?domain_id=${selectedSite?.domain_id || ''}`}
              className="px-3 py-1.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 shrink-0 text-center"
            >
              Open Credential Vault
            </Link>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {syncError && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>WordPress REST sync notice: {syncError}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Connections summary */}
      {connections.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {connections.map((conn) => (
            <div
              key={conn.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 truncate">
                  {conn.authenticated_username || 'Verified Connection'}
                </span>
                <ConnectionStatusBadge status={conn.connection_status} />
              </div>
              <div className="text-[11px] text-slate-500 space-y-0.5">
                <div>
                  Method: <span className="font-medium text-slate-700">{conn.integration_method}</span>
                </div>
                <div>
                  Verified Role:{' '}
                  <span className="font-medium text-slate-700 capitalize">
                    {conn.verified_role || 'unknown'}
                  </span>
                </div>
                <div>
                  Capabilities:{' '}
                  <span className="font-medium text-slate-700">
                    {(conn.available_permissions || []).join(', ') || 'Authenticated'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Provisioned One-Time Password Reveal Banner */}
      {provisionedSecret && (
        <div className="bg-white rounded-2xl border-2 border-brand-500 shadow-lg p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Account Provisioned — One-Time Password Shown Once
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Copy or package this CSPRNG password now for <strong>{provisionedSecret.username}</strong> ({provisionedSecret.role}) on <strong>{provisionedSecret.domain}</strong>. WPScout never stores generated user passwords in plaintext.
                </p>
              </div>
            </div>
            <button
              onClick={() => setProvisionedSecret(null)}
              className="text-xs text-slate-500 hover:text-slate-700 font-semibold"
            >
              Dismiss
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 flex items-center justify-between gap-3">
            <code className="text-xs sm:text-sm font-mono break-all select-all">
              {provisionedSecret.oneTimePassword}
            </code>
            <button
              onClick={handleCopyOneTimePassword}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold shrink-0"
            >
              {copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowHandoverForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Package as Expiring Single-View Handover</span>
            </button>
          </div>

          {showHandoverForm && (
            <form onSubmit={handleCreateHandover} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Recipient Label
                </label>
                <input
                  type="text"
                  required
                  value={recipientLabel}
                  onChange={(e) => setRecipientLabel(e.target.value)}
                  placeholder="Client Developer"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Expires (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={10080}
                  value={expiresInMinutes}
                  onChange={(e) => setExpiresInMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Max Views
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={maxViews}
                  onChange={(e) => setMaxViews(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Confirm Your WPScout Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPasswordForHandover}
                  onChange={(e) => setCurrentPasswordForHandover(e.target.value)}
                  placeholder="Re-authenticate"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div className="md:col-span-4 flex justify-end">
                <button
                  type="submit"
                  disabled={creatingHandover}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
                >
                  {creatingHandover ? 'Encrypting Handover...' : 'Generate Encrypted Handover Token'}
                </button>
              </div>
            </form>
          )}

          {handoverResult && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
              <p className="font-semibold">
                Encrypted Handover Created for {handoverResult.recipient_label} (Max views: {handoverResult.max_views})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-emerald-700">Token:</span>
                <code className="px-2 py-1 rounded bg-white border border-emerald-200 font-mono select-all">
                  {handoverResult.handover_token}
                </code>
                <span className="text-[11px] text-emerald-700">
                  Redeem in Credential Vault before {formatDateTime(handoverResult.expires_at)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Managed WordPress Accounts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Managed WordPress Accounts</h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {accounts.length} account(s) recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Username</th>
                <th className="py-3.5 px-4">Display Name &amp; Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status &amp; WP ID</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4">Updated</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loadingAccounts ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading WordPress accounts...
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No WordPress accounts synchronized or provisioned for this website yet.
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                      {acc.username}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">{acc.display_name || acc.username}</div>
                      <div className="text-[11px] text-slate-500">{acc.email || '—'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
                          acc.role === 'administrator'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                        {acc.provisioning_status}
                      </span>
                      {acc.wp_user_id ? <span className="ml-1.5 font-mono text-[11px]">#{acc.wp_user_id}</span> : null}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                      {acc.description || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {acc.updated_at ? formatDateTime(acc.updated_at) : acc.created_at ? formatDateTime(acc.created_at) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setEditingAccount(acc);
                          setNewRole(acc.role);
                          setConfirmRoleAdmin(false);
                        }}
                        disabled={!isAuthorizedSite}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-[11px] font-semibold disabled:opacity-50"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Change Role</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision Account Modal */}
      {showProvisionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Provision WordPress Account</h3>
                <p className="text-[11px] text-slate-500">
                  Authorized target: {selectedSite?.domain}
                </p>
              </div>
              <button
                onClick={() => setShowProvisionModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleProvisionSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="client_auditor"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="auditor@client.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Client Auditor"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WordPress Role *</label>
                  <select
                    value={requestedRole}
                    onChange={(e) => {
                      setRequestedRole(e.target.value);
                      setConfirmAdminPrivilege(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  >
                    {WP_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {connections.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Verified Connection
                  </label>
                  <select
                    value={connectionId}
                    onChange={(e) => setConnectionId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  >
                    {connections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.authenticated_username || 'Connection'} ({c.integration_method} · {c.connection_status})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes / Purpose</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Authorized temporary client audit account"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmCreation}
                    onChange={(e) => setConfirmCreation(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-slate-700">
                    I confirm this website is authorized for account provisioning and understand a 20-character CSPRNG one-time password will be generated without plaintext storage.
                  </span>
                </label>

                {requestedRole === 'administrator' && (
                  <label className="flex items-start gap-2 cursor-pointer p-2 rounded-lg bg-rose-50 border border-rose-200">
                    <input
                      type="checkbox"
                      checked={confirmAdminPrivilege}
                      onChange={(e) => setConfirmAdminPrivilege(e.target.checked)}
                      className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                    />
                    <span className="text-rose-800 font-medium">
                      High-Privilege Confirmation: Assigning the <strong>administrator</strong> role grants full control over the target WordPress website. Confirm explicit approval.
                    </span>
                  </label>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProvisionModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    provisioning ||
                    !confirmCreation ||
                    (requestedRole === 'administrator' && !confirmAdminPrivilege)
                  }
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
                >
                  {provisioning ? 'Provisioning...' : 'Provision WordPress Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Role Modal */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Update Role: {editingAccount.username}
              </h3>
              <button
                onClick={() => setEditingAccount(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleRoleUpdate} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New WordPress Role</label>
                <select
                  value={newRole}
                  onChange={(e) => {
                    setNewRole(e.target.value);
                    setConfirmRoleAdmin(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  {WP_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {newRole === 'administrator' && (
                <label className="flex items-start gap-2 cursor-pointer p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <input
                    type="checkbox"
                    checked={confirmRoleAdmin}
                    onChange={(e) => setConfirmRoleAdmin(e.target.checked)}
                    className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                  />
                  <span className="text-rose-800 font-medium">
                    Confirm elevating <strong>{editingAccount.username}</strong> to <strong>administrator</strong>.
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingRole || (newRole === 'administrator' && !confirmRoleAdmin)}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
                >
                  {updatingRole ? 'Updating...' : 'Save Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
