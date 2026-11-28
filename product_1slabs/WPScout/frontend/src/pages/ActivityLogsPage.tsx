import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  RefreshCw,
  Search,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { GenericStatusBadge } from '../components/Badges';
import { UnifiedActivityLogItem } from '../types';
import { formatDateTime } from '../utils/format';

export const ActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<UnifiedActivityLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        module: moduleFilter,
        status_filter: statusFilter,
        page: String(page),
        page_size: String(pageSize),
      });
      if (search.trim()) qs.set('search', search.trim());
      const res = await apiRequest<{ total: number; logs: UnifiedActivityLogItem[] }>(
        `/api/activity-logs?${qs.toString()}`
      );
      setLogs(res.logs || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [moduleFilter, statusFilter, page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Unified Platform Activity Logs</h2>
            <p className="text-xs text-slate-500">
              End-to-end audit stream spanning Discovery, Security Assessment, Validation Lab, Access Vault, Connections, Publishing, and Backlink Monitoring.
            </p>
          </div>
        </div>
        <button
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadLogs()}
            placeholder="Search action, target domain, or operator..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value="all">All Modules</option>
          <option value="discovery">Discovery</option>
          <option value="security">Security &amp; Lab</option>
          <option value="access">Access Governance</option>
          <option value="backlinks">Backlink &amp; Publishing</option>
          <option value="system">System &amp; RBAC</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value="all">All Results</option>
          <option value="success">Success</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="denied">Denied</option>
          <option value="failed">Failed</option>
        </select>
        <button
          onClick={() => {
            setPage(1);
            loadLogs();
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
        >
          Apply Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Module</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-4">Event / Title</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Details / Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-400">Loading platform logs...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-400">No activity records matched filters.</td></tr>
              ) : (
                logs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                      {item.created_at ? formatDateTime(item.created_at) : '—'}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-slate-700">{item.module}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{item.actor}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <div className="font-mono text-[10px] text-slate-400">{item.action}</div>
                    </td>
                    <td className="py-3.5 px-4"><GenericStatusBadge status={item.status} /></td>
                    <td className="py-3.5 px-4 max-w-md font-mono text-[11px] text-slate-600 break-all">
                      {item.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Total {total} event(s) · Page {page} / {totalPages}</span>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

