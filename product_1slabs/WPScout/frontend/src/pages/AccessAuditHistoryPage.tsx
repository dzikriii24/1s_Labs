import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Filter,
  History,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  AccessAuditLogRecord,
  AccessAuditTableRow,
  CredentialAccessLogRecord,
} from '../types';
import { formatDateTime } from '../utils/format';

export const AccessAuditHistoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'audit' | 'vault'>('audit');
  const [domainFilter, setDomainFilter] = useState<string>(searchParams.get('domain_id') || '');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [resultFilter, setResultFilter] = useState<string>('all');

  const [sites, setSites] = useState<AccessAuditTableRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AccessAuditLogRecord[]>([]);
  const [credentialLogs, setCredentialLogs] = useState<CredentialAccessLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const qs = new URLSearchParams();
      if (domainFilter) qs.set('domain_id', domainFilter);
      if (resultFilter !== 'all') qs.set('result', resultFilter);

      const [historyRes, sitesRes] = await Promise.all([
        apiRequest<{
          audit_logs: AccessAuditLogRecord[];
          credential_access_logs: CredentialAccessLogRecord[];
        }>(`/api/access/audit/history?${qs.toString()}`),
        apiRequest<{ rows: AccessAuditTableRow[] }>('/api/access/audit/table'),
      ]);
      setAuditLogs(historyRes.audit_logs || []);
      setCredentialLogs(historyRes.credential_access_logs || []);
      setSites(sitesRes.rows || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load access audit history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [domainFilter, resultFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = actionFilter.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.domain || '').toLowerCase().includes(q) ||
        (l.username || '').toLowerCase().includes(q)
    );
  }, [auditLogs, actionFilter]);

  const filteredCredLogs = useMemo(() => {
    const q = actionFilter.trim().toLowerCase();
    return credentialLogs.filter((l) => {
      if (resultFilter !== 'all' && l.status.toLowerCase() !== resultFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        l.access_type.toLowerCase().includes(q) ||
        (l.domain || '').toLowerCase().includes(q) ||
        (l.reason || '').toLowerCase().includes(q)
      );
    });
  }, [credentialLogs, actionFilter, resultFilter]);

  const handleDomainFilterChange = (val: string) => {
    setDomainFilter(val);
    if (val) setSearchParams({ domain_id: val }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Access Audit History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Immutable operational and credential vault audit trails. Secrets and plaintext passwords are strictly sanitized out of all log metadata.
          </p>
        </div>
        <button
          onClick={loadHistory}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Tabs + Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="inline-flex p-1 rounded-xl bg-slate-100">
            <button
              onClick={() => setActiveTab('audit')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'audit'
                  ? 'bg-white text-brand-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Access Audit Trail ({filteredAuditLogs.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('vault')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'vault'
                  ? 'bg-white text-brand-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Credential Vault Access Logs ({filteredCredLogs.length})</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sensitive Field Sanitization Enabled</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Website Filter
            </label>
            <select
              value={domainFilter}
              onChange={(e) => handleDomainFilterChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="">All Websites</option>
              {sites.map((s) => (
                <option key={s.domain_id} value={String(s.domain_id)}>
                  {s.domain}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Result Filter
            </label>
            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="all">All Results</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
              <option value="Denied">Denied</option>
            </select>
          </div>

          <div className="md:col-span-2 flex gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Filter Action / Domain / Operator
              </label>
              <input
                type="text"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                placeholder={
                  activeTab === 'audit'
                    ? 'e.g. authorization_verified, connection_verify, account_created'
                    : 'e.g. store, reveal, handover_create, rotate'
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button
              onClick={loadHistory}
              className="self-end inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tables */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        {activeTab === 'audit' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Operator</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Target Website</th>
                  <th className="py-3.5 px-4">Result</th>
                  <th className="py-3.5 px-4">Sanitized Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      Loading access audit logs...
                    </td>
                  </tr>
                ) : filteredAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No access audit entries match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                        {log.created_at ? formatDateTime(log.created_at) : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {log.username || 'system'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-900 font-semibold">
                        {log.action}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700">
                        {log.domain || 'Workspace'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            log.result === 'Success' || log.result === 'Verified'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : log.result === 'Denied'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {log.result}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-md">
                        {log.metadata && Object.keys(log.metadata).length > 0 ? (
                          <div className="font-mono text-[11px] text-slate-600 break-all">
                            {JSON.stringify(log.metadata)}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Operator</th>
                  <th className="py-3.5 px-4">Vault Event</th>
                  <th className="py-3.5 px-4">Website &amp; Cred ID</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Source IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Loading credential vault access logs...
                    </td>
                  </tr>
                ) : filteredCredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No credential vault events logged yet.
                    </td>
                  </tr>
                ) : (
                  filteredCredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                        {log.created_at ? formatDateTime(log.created_at) : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {log.username || 'system'}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                        {log.access_type}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-mono">
                        {log.domain || 'Workspace'}
                        {log.credential_id ? ` · #${log.credential_id}` : ''}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            log.status === 'Success'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : log.status === 'Denied'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-md">
                        {log.reason || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {log.ip_address || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
