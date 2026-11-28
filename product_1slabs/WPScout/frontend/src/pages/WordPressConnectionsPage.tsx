import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  AuthorizationStatusBadge,
  ConnectionStatusBadge,
} from '../components/Badges';
import { WordPressConnectionFullRecord } from '../types';
import { formatDateTime } from '../utils/format';

interface AuthorizedSiteOption {
  domain_id: number;
  domain: string;
  website_url: string;
  authorization_status: string;
}

export const WordPressConnectionsPage: React.FC = () => {
  const [connections, setConnections] = useState<WordPressConnectionFullRecord[]>([]);
  const [authorizedSites, setAuthorizedSites] = useState<AuthorizedSiteOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Connect Modal
  const [connectOpen, setConnectOpen] = useState(false);
  const [domainId, setDomainId] = useState<number>(0);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [username, setUsername] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [accountRole, setAccountRole] = useState('editor');
  const [submitting, setSubmitting] = useState(false);

  const loadConnections = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        connections: WordPressConnectionFullRecord[];
        authorized_domains: AuthorizedSiteOption[];
      }>('/api/backlinks/connections');
      setConnections(res.connections || []);
      const sites = res.authorized_domains || [];
      setAuthorizedSites(sites);
      if (sites.length > 0 && !domainId) {
        setDomainId(sites[0].domain_id);
        setWebsiteUrl(sites[0].website_url);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to load WordPress connections.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConnections();
  }, []);

  const handleDomainSelect = (id: number) => {
    setDomainId(id);
    const match = authorizedSites.find((s) => s.domain_id === id);
    if (match) setWebsiteUrl(match.website_url);
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string; connection: WordPressConnectionFullRecord }>(
        '/api/backlinks/connections/onboard',
        {
          method: 'POST',
          body: JSON.stringify({
            domain_id: domainId,
            website_url: websiteUrl.trim(),
            username: username.trim(),
            application_password: appPassword,
            account_role: accountRole,
            integration_method: 'wp_rest_app_password',
          }),
        }
      );
      setAppPassword('');
      setConnectOpen(false);
      setBanner({
        type: res.connection.connection_status === 'Verified' ? 'success' : 'error',
        text: res.message,
      });
      await loadConnections();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Connection onboarding failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncConnection = async (connId: number) => {
    setSyncingId(connId);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string; connection: WordPressConnectionFullRecord }>(
        `/api/backlinks/connections/${connId}/sync`,
        { method: 'POST' }
      );
      setBanner({
        type: res.connection.connection_status === 'Verified' ? 'success' : 'error',
        text: res.message,
      });
      await loadConnections();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Connection sync failed.' });
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Authorized WordPress Connection Manager
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
              Connect authorized WordPress websites using official REST API and Application Passwords.
              Credentials are encrypted at rest with AES-256-GCM in Credential Vault and never displayed in plaintext.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/access"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Authorize Sites</span>
          </Link>
          <button
            onClick={() => setConnectOpen(true)}
            disabled={authorizedSites.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-50 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Connect WordPress Site</span>
          </button>
        </div>
      </div>

      {authorizedSites.length === 0 && !loading && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span>
            No authorized WordPress domains ready yet. Verify ownership or client authorization in Access Intelligence before connecting REST API credentials.
          </span>
          <Link to="/access" className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold shrink-0">
            Open Authorization Hub
          </Link>
        </div>
      )}

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button onClick={() => setBanner(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Connections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
            Loading WordPress connections...
          </div>
        ) : connections.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
            No WordPress REST connections registered yet. Click &ldquo;Connect WordPress Site&rdquo; on an authorized target.
          </div>
        ) : (
          connections.map((conn) => {
            const caps = conn.publishing_capabilities;
            return (
              <div
                key={conn.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{conn.website_name || conn.domain}</h3>
                      <div className="font-mono text-xs text-brand-600 break-all">{conn.website_url}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <ConnectionStatusBadge status={conn.connection_status} />
                      {conn.authorization_status && (
                        <AuthorizationStatusBadge status={conn.authorization_status} />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Connected Account</span>
                      <div className="font-mono font-semibold text-slate-800 mt-0.5">
                        {conn.authenticated_username || '—'} ({conn.verified_role || 'pending'})
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Last Synchronization</span>
                      <div className="text-slate-700 mt-0.5">
                        {conn.last_synced_at
                          ? formatDateTime(conn.last_synced_at)
                          : conn.last_verified_at
                          ? formatDateTime(conn.last_verified_at)
                          : 'Never'}
                      </div>
                    </div>
                  </div>

                  {/* Publishing Capabilities Matrix */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Available Publishing Capabilities
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {[
                        { ok: caps?.can_create_draft, label: 'Create Draft' },
                        { ok: caps?.can_submit_pending, label: 'Submit Pending' },
                        { ok: caps?.can_schedule, label: 'Schedule Posts' },
                        { ok: caps?.can_publish_directly, label: 'Direct Publish' },
                      ].map((item) => (
                        <span
                          key={item.label}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border font-medium ${
                            item.ok
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Granted Permissions */}
                  {conn.granted_permissions && conn.granted_permissions.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Granted WordPress Capabilities
                      </div>
                      <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                        {conn.granted_permissions.slice(0, 14).map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {conn.error_message && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">
                      {conn.error_message}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <Link
                    to={`/access/vault?domain_id=${conn.domain_id}`}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-brand-600 font-medium"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Encrypted Vault Record</span>
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSyncConnection(conn.id)}
                      disabled={syncingId === conn.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingId === conn.id ? 'animate-spin' : ''}`} />
                      <span>Verify &amp; Sync</span>
                    </button>
                    <Link
                      to={`/backlinks/campaigns?domain_id=${conn.domain_id}`}
                      className="px-3 py-1.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                    >
                      New Campaign
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Connect WordPress Modal */}
      {connectOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Connect Authorized WordPress Site</h3>
              </div>
              <button onClick={() => setConnectOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConnectSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Authorized Domain *</label>
                <select
                  value={domainId}
                  onChange={(e) => handleDomainSelect(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {authorizedSites.map((s) => (
                    <option key={s.domain_id} value={s.domain_id}>
                      {s.domain} ({s.authorization_status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WordPress Base URL * (include subpath if applicable, e.g. /sandbox)
                </label>
                <input
                  type="url"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WordPress Username *</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="wp_publisher"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expected Role</label>
                  <select
                    value={accountRole}
                    onChange={(e) => setAccountRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="editor">Editor</option>
                    <option value="author">Author</option>
                    <option value="contributor">Contributor</option>
                    <option value="administrator">Administrator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WordPress Application Password * (Encrypted AES-256-GCM at Rest)
                </label>
                <input
                  type="password"
                  required
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
                >
                  {submitting ? 'Encrypting & Verifying...' : 'Save & Verify REST Connection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

