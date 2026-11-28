import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  LogIn,
  RefreshCw,
  ShieldCheck,
  UserCog,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { LoginEndpointRecord } from '../types';
import { HttpStatusBadge } from './Badges';
import { formatDateTime } from '../utils/format';

interface WebsiteAccessPosturePanelProps {
  domainId: number;
  domainName?: string;
}

export const WebsiteAccessPosturePanel: React.FC<WebsiteAccessPosturePanelProps> = ({
  domainId,
  domainName,
}) => {
  const [endpoints, setEndpoints] = useState<LoginEndpointRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scanning, setScanning] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadEndpoints = async (scanNow = false) => {
    if (!domainId) return;
    if (scanNow) setScanning(true);
    else setLoading(true);
    setNotice(null);
    try {
      const res = await apiRequest<{ endpoints: LoginEndpointRecord[] }>(
        scanNow
          ? `/api/access/websites/${domainId}/login-endpoints/scan`
          : `/api/access/websites/${domainId}/login-endpoints`,
        scanNow ? { method: 'POST' } : undefined
      );
      setEndpoints(res.endpoints || []);
      if (scanNow) {
        setNotice(`Login endpoint discovery refreshed for ${domainName || `domain #${domainId}`}.`);
      }
    } catch (err: any) {
      setNotice(err.message || 'Login endpoint inspection requires website ownership/client authorization.');
    } finally {
      setLoading(false);
      setScanning(false);
    }
  };

  useEffect(() => {
    loadEndpoints(false);
  }, [domainId]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-4">
      <div className="border-b border-slate-200 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <LogIn className="w-4 h-4 text-brand-600" />
            <span>Access &amp; WordPress Login Endpoints Posture</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Read-only availability checks for <code>/wp-login.php</code>, <code>/wp-admin/</code>, and{' '}
            <code>/wp-admin/admin-ajax.php</code>. Strictly non-intrusive; no authentication bypass or guessing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => loadEndpoints(true)}
            disabled={scanning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? 'Scanning...' : 'Probe Login Endpoints'}</span>
          </button>
          <Link
            to="/access"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold hover:bg-brand-100"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Access Intelligence</span>
          </Link>
          <Link
            to={`/access/vault?domain_id=${domainId}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Credential Vault</span>
          </Link>
          <Link
            to={`/access/accounts?domain_id=${domainId}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UserCog className="w-3.5 h-3.5" />
            <span>Accounts</span>
          </Link>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-400">
          Loading login endpoint posture...
        </div>
      ) : endpoints.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          No login endpoint posture recorded yet. Click &ldquo;Probe Login Endpoints&rdquo; on an authorized website to inspect endpoint reachability.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {endpoints.map((ep) => (
            <div
              key={ep.id || ep.endpoint_path}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-900">{ep.endpoint_path}</span>
                <HttpStatusBadge status={ep.http_status} />
              </div>
              <div className="flex items-center gap-1.5">
                {ep.is_available ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span className="font-medium text-slate-700">
                  {ep.is_available ? 'Publicly Accessible' : 'Restricted / Not Exposed'}
                </span>
                <span className="ml-auto text-[11px] font-mono text-slate-500">
                  {ep.https_status ? 'HTTPS' : 'HTTP'}
                </span>
              </div>
              {ep.login_url && (
                <a
                  href={ep.login_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-brand-600 hover:underline truncate max-w-full"
                >
                  <span className="truncate">{ep.login_url}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              )}
              {ep.redirect_destination && (
                <div className="text-[11px] text-slate-500 truncate">
                  Redirect: <span className="font-mono">{ep.redirect_destination}</span>
                </div>
              )}
              {ep.detected_at && (
                <div className="text-[10px] text-slate-400">
                  Checked: {formatDateTime(ep.detected_at)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

