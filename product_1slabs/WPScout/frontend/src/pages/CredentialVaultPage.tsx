import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Lock,
  Plus,
  Eye,
  RefreshCw,
  Trash2,
  ShieldCheck,
  KeyRound,
  Share2,
  X,
  CheckCircle2,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  EncryptedCredentialRecord,
  WebsiteAuthorizationRecord,
} from '../types';
import { formatDateTime } from '../utils/format';

export const CredentialVaultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const domainFilterId = searchParams.get('domain_id');

  const [credentials, setCredentials] = useState<EncryptedCredentialRecord[]>([]);
  const [authorizations, setAuthorizations] = useState<WebsiteAuthorizationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Credential Modal
  const [addOpen, setAddOpen] = useState(false);
  const [formDomainId, setFormDomainId] = useState<number>(domainFilterId ? Number(domainFilterId) : 0);
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formLoginUrl, setFormLoginUrl] = useState('');
  const [formAuthType, setFormAuthType] = useState('application_password');
  const [formRole, setFormRole] = useState('subscriber');
  const [formOwner, setFormOwner] = useState('1sLabs Operations');
  const [formDesc, setFormDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reveal Secret Modal (requires explicit administrator password re-auth)
  const [revealTarget, setRevealTarget] = useState<EncryptedCredentialRecord | null>(null);
  const [reauthPwd, setReauthPwd] = useState('');
  const [revealReason, setRevealReason] = useState('Authorized operational review');
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);

  // Rotate Secret Modal
  const [rotateTarget, setRotateTarget] = useState<EncryptedCredentialRecord | null>(null);
  const [newRotatedPwd, setNewRotatedPwd] = useState('');

  // Handover Modal (Create + Redeem)
  const [handoverTarget, setHandoverTarget] = useState<EncryptedCredentialRecord | null>(null);
  const [handoverRecipient, setHandoverRecipient] = useState('');
  const [handoverExpiry, setHandoverExpiry] = useState(60);
  const [handoverReauth, setHandoverReauth] = useState('');
  const [createdHandoverToken, setCreatedHandoverToken] = useState<string | null>(null);

  const [redeemOpen, setRedeemOpen] = useState(false);
  const [redeemToken, setRedeemToken] = useState('');
  const [redeemReauth, setRedeemReauth] = useState('');
  const [redeemedPayload, setRedeemedPayload] = useState<any | null>(null);

  const loadVault = async () => {
    setLoading(true);
    try {
      const qs = domainFilterId ? `?domain_id=${domainFilterId}` : '';
      const [credRes, authRes] = await Promise.all([
        apiRequest<{ credentials: EncryptedCredentialRecord[] }>(`/api/access/credentials${qs}`),
        apiRequest<{ authorizations: WebsiteAuthorizationRecord[] }>('/api/access/authorization'),
      ]);
      setCredentials(credRes.credentials);
      const activeAuths = authRes.authorizations.filter((a) => a.is_active);
      setAuthorizations(activeAuths);
      if (!formDomainId && activeAuths.length > 0) {
        setFormDomainId(activeAuths[0].domain_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVault();
  }, [domainFilterId]);

  const handleAddCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/access/credentials', {
        method: 'POST',
        body: JSON.stringify({
          domain_id: formDomainId,
          login_url: formLoginUrl || undefined,
          username: formUsername,
          password: formPassword,
          auth_type: formAuthType,
          account_role: formRole,
          account_description: formDesc,
          credential_owner: formOwner,
        }),
      });
      setBanner({ type: 'success', text: res.message });
      setAddOpen(false);
      setFormUsername('');
      setFormPassword('');
      setFormDesc('');
      await loadVault();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to store credential.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revealTarget) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ secret_value: string }>(
        `/api/access/credentials/${revealTarget.id}/reveal`,
        {
          method: 'POST',
          body: JSON.stringify({ current_password: reauthPwd, reason: revealReason }),
        }
      );
      setRevealedSecret(res.secret_value);
      setReauthPwd('');
    } catch (err: any) {
      alert(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRotatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rotateTarget) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/access/credentials/${rotateTarget.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ password: newRotatedPwd }),
        }
      );
      setBanner({ type: 'success', text: res.message });
      setRotateTarget(null);
      setNewRotatedPwd('');
      await loadVault();
    } catch (err: any) {
      alert(err.message || 'Rotation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyConnection = async (cred: EncryptedCredentialRecord) => {
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string; connection: any }>(
        '/api/access/connections/verify',
        {
          method: 'POST',
          body: JSON.stringify({
            domain_id: cred.domain_id,
            credential_id: cred.id,
            integration_method:
              cred.auth_type === 'wordpress_login' ? 'wp_cookie_auth' : 'wp_rest_app_password',
          }),
        }
      );
      setBanner({
        type: res.connection.connection_status === 'Verified' ? 'success' : 'error',
        text: res.message,
      });
      await loadVault();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Verification failed.' });
    }
  };

  const handleDeleteCredential = async (cred: EncryptedCredentialRecord) => {
    if (!window.confirm(`Permanently delete encrypted credential '${cred.username}' for ${cred.domain}?`))
      return;
    try {
      const res = await apiRequest<{ message: string }>(`/api/access/credentials/${cred.id}`, {
        method: 'DELETE',
      });
      setBanner({ type: 'success', text: res.message });
      await loadVault();
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleCreateHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverTarget) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ handover_token: string }>(
        `/api/access/credentials/${handoverTarget.id}/handover`,
        {
          method: 'POST',
          body: JSON.stringify({
            recipient_label: handoverRecipient,
            expires_in_minutes: handoverExpiry,
            max_views: 1,
            current_password: handoverReauth,
          }),
        }
      );
      setCreatedHandoverToken(res.handover_token);
      setHandoverReauth('');
    } catch (err: any) {
      alert(err.message || 'Failed to create secure handover.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeemHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/access/handovers/${redeemToken.trim()}/redeem`, {
        method: 'POST',
        body: JSON.stringify({ current_password: redeemReauth }),
      });
      setRedeemedPayload(res);
      setRedeemReauth('');
    } catch (err: any) {
      alert(err.message || 'Failed to redeem handover token.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Vault Security Architecture Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Encrypted WordPress Credential Vault (AES-256-GCM)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
              Stores only credentials explicitly supplied by authorized operators for verified
              websites. Passwords are encrypted at rest using authenticated encryption, masked by
              default, never exposed in standard API responses, and require explicit administrator
              re-authentication to reveal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setRedeemedPayload(null);
              setRedeemToken('');
              setRedeemReauth('');
              setRedeemOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Redeem Handover Token</span>
          </button>

          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Store Authorized Credential</span>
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
          <button onClick={() => setBanner(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {domainFilterId && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-800">
          <span>Showing credentials filtered for Domain ID #{domainFilterId}</span>
          <button
            onClick={() => navigate('/access/vault')}
            className="font-semibold underline"
          >
            Show All Vault Credentials
          </button>
        </div>
      )}

      {/* Credentials Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Website &amp; Login URL</th>
                <th className="py-3.5 px-3">Username</th>
                <th className="py-3.5 px-3">Password (Masked)</th>
                <th className="py-3.5 px-3">Role &amp; Method</th>
                <th className="py-3.5 px-3">Owner &amp; Description</th>
                <th className="py-3.5 px-3">Created</th>
                <th className="py-3.5 px-3">Last Verified</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {credentials.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-slate-900">{c.domain}</div>
                    <div className="text-[11px] font-mono text-slate-500 truncate max-w-[200px]">
                      {c.login_url}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-semibold text-slate-900">
                    {c.username}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-slate-600">
                      <span>{c.password_masked}</span>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1 rounded">
                        {c.encryption_algorithm}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 font-mono text-[11px] font-semibold">
                      {c.account_role}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1">{c.auth_type}</div>
                  </td>
                  <td className="py-3.5 px-3 max-w-xs">
                    <div className="font-semibold text-slate-800">{c.credential_owner}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {c.account_description || 'No description'}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500">
                    {formatDateTime(c.created_at)}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500">
                    {c.last_verified_at ? formatDateTime(c.last_verified_at) : 'Unverified'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleVerifyConnection(c)}
                        title="Verify Connection Now"
                        className="p-1.5 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setRevealTarget(c);
                          setRevealedSecret(null);
                          setReauthPwd('');
                        }}
                        title="Reveal Secret (Requires Re-Authentication)"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setRotateTarget(c);
                          setNewRotatedPwd('');
                        }}
                        title="Rotate Secret"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setHandoverTarget(c);
                          setCreatedHandoverToken(null);
                          setHandoverRecipient('');
                          setHandoverReauth('');
                        }}
                        title="Create Expiring Handover Token"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCredential(c)}
                        title="Delete Credential"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && credentials.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No credentials stored in the vault yet. Only authorized websites can store
                    operator-supplied credentials.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Credential Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                Store Authorized WordPress Credential
              </h3>
              <button onClick={() => setAddOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleAddCredential} className="p-6 space-y-4 text-xs">
              {authorizations.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>No Authorized Websites Available</span>
                  </div>
                  <p>
                    Credentials can only be stored for websites with Verified Ownership or Client
                    Authorization.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/access')}
                    className="px-3 py-1.5 rounded-lg bg-brand-600 text-white font-semibold"
                  >
                    Go to Access Intelligence to Authorize a Website
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Authorized Website
                    </label>
                    <select
                      value={formDomainId}
                      onChange={(e) => setFormDomainId(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono"
                    >
                      {authorizations.map((a) => (
                        <option key={a.domain_id} value={a.domain_id}>
                          {a.domain} ({a.verification_status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        WordPress Username
                      </label>
                      <input
                        type="text"
                        required
                        value={formUsername}
                        onChange={(e) => setFormUsername(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Application Password / Password
                      </label>
                      <input
                        type="password"
                        required
                        value={formPassword}
                        onChange={(e) => setFormPassword(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Authentication Type
                      </label>
                      <select
                        value={formAuthType}
                        onChange={(e) => setFormAuthType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="application_password">
                          WP REST Application Password (Recommended)
                        </option>
                        <option value="wordpress_login">WordPress Login Credentials</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Account Role
                      </label>
                      <select
                        value={formRole}
                        onChange={(e) => setFormRole(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="subscriber">subscriber</option>
                        <option value="contributor">contributor</option>
                        <option value="author">author</option>
                        <option value="editor">editor</option>
                        <option value="administrator">administrator</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Credential Owner
                      </label>
                      <input
                        type="text"
                        required
                        value={formOwner}
                        onChange={(e) => setFormOwner(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Login URL (Optional)
                      </label>
                      <input
                        type="text"
                        value={formLoginUrl}
                        onChange={(e) => setFormLoginUrl(e.target.value)}
                        placeholder="https://domain.com/wp-login.php"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Account Description
                    </label>
                    <input
                      type="text"
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="e.g., Dedicated read-only / maintenance WP Application Password"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setAddOpen(false)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                    >
                      {submitting ? 'Encrypting...' : 'Encrypt & Store in Vault'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Reveal Secret Modal */}
      {revealTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                Explicit Re-Authentication to Reveal Secret
              </h3>
              <button onClick={() => setRevealTarget(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              {revealedSecret ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono break-all select-all">
                    {revealedSecret}
                  </div>
                  <p className="text-slate-500">
                    This secret access event has been logged in the Credential Access Audit Log.
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(revealedSecret);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Secret
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRevealSecret} className="space-y-3">
                  <p className="text-slate-600">
                    Enter your WPScout administrator password to decrypt and reveal the stored
                    secret for <strong className="font-mono">{revealTarget.username}</strong> on{' '}
                    <strong className="font-mono">{revealTarget.domain}</strong>.
                  </p>
                  <input
                    type="password"
                    required
                    value={reauthPwd}
                    onChange={(e) => setReauthPwd(e.target.value)}
                    placeholder="Current WPScout account password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={revealReason}
                    onChange={(e) => setRevealReason(e.target.value)}
                    placeholder="Audit reason"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setRevealTarget(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold"
                    >
                      Authenticate &amp; Reveal
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rotate Password Modal */}
      {rotateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                Rotate Credential Secret ({rotateTarget.username})
              </h3>
              <button onClick={() => setRotateTarget(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleRotatePassword} className="p-6 space-y-4 text-xs">
              <input
                type="password"
                required
                value={newRotatedPwd}
                onChange={(e) => setNewRotatedPwd(e.target.value)}
                placeholder="Enter new rotated password or Application Password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRotateTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold"
                >
                  Rotate &amp; Re-encrypt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Expiring Handover Modal */}
      {handoverTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                Create Secure Expiring Secret Handover
              </h3>
              <button onClick={() => setHandoverTarget(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              {createdHandoverToken ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    Single-view handover token generated (expires in {handoverExpiry} minutes):
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono break-all select-all">
                    {createdHandoverToken}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateHandover} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={handoverRecipient}
                    onChange={(e) => setHandoverRecipient(e.target.value)}
                    placeholder="Authorized recipient name (e.g., Client DevOps Lead)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <input
                    type="number"
                    min={5}
                    max={10080}
                    value={handoverExpiry}
                    onChange={(e) => setHandoverExpiry(Number(e.target.value))}
                    placeholder="Expiration in minutes"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                  <input
                    type="password"
                    required
                    value={handoverReauth}
                    onChange={(e) => setHandoverReauth(e.target.value)}
                    placeholder="Your WPScout administrator password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setHandoverTarget(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold"
                    >
                      Generate Single-View Token
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Redeem Handover Token Modal */}
      {redeemOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Redeem Secure Handover Token</h3>
              <button onClick={() => setRedeemOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              {redeemedPayload ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div>
                      Website: <strong className="font-mono">{redeemedPayload.domain}</strong>
                    </div>
                    <div>
                      Username: <strong className="font-mono">{redeemedPayload.username}</strong> (
                      {redeemedPayload.account_role})
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono break-all select-all">
                    {redeemedPayload.secret_value}
                  </div>
                  <div className="text-amber-700 font-medium">
                    Remaining views: {redeemedPayload.remaining_views}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRedeemHandover} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={redeemToken}
                    onChange={(e) => setRedeemToken(e.target.value)}
                    placeholder="Paste wph-... handover token"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                  <input
                    type="password"
                    required
                    value={redeemReauth}
                    onChange={(e) => setRedeemReauth(e.target.value)}
                    placeholder="Your WPScout account password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setRedeemOpen(false)}
                      className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold"
                    >
                      Redeem Secret
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

