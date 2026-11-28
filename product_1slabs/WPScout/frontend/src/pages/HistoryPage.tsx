import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Trash2,
  Download,
  Eye,
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { apiRequest, downloadCsvExport } from '../services/api';
import { DiscoveryTaskRecord, DomainSummary } from '../types';
import { formatDateTime } from '../utils/format';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();

  const [history, setHistory] = useState<DiscoveryTaskRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [rerunningId, setRerunningId] = useState<number | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('status_filter', statusFilter);
      if (dateFilter) qs.set('date_filter', dateFilter);
      if (search.trim()) qs.set('search', search.trim());

      const res = await apiRequest<{ history: DiscoveryTaskRecord[] }>(
        `/api/history?${qs.toString()}`
      );
      setHistory(res.history);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [statusFilter, dateFilter]);

  const handleRerun = async (taskId: number) => {
    setRerunningId(taskId);
    try {
      await apiRequest(`/api/history/${taskId}/rerun`, { method: 'POST' });
      await loadHistory();
    } catch (err: any) {
      alert(err.message || 'Failed to re-run search task.');
    } finally {
      setRerunningId(null);
    }
  };

  const handleDelete = async (taskId: number, name: string) => {
    if (!window.confirm(`Delete search history record '${name}'?`)) return;
    try {
      await apiRequest(`/api/history/${taskId}`, { method: 'DELETE' });
      await loadHistory();
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleExportTaskResults = async (taskId: number) => {
    try {
      const detail = await apiRequest<{ domains: DomainSummary[] }>(`/api/history/${taskId}`);
      const ids = detail.domains.map((d) => d.id);
      if (ids.length === 0) {
        alert('No domains associated with this search record.');
        return;
      }
      await downloadCsvExport({
        export_type: 'selected_domains',
        domain_ids: ids,
      });
    } catch (err: any) {
      alert(err.message || 'Export failed.');
    }
  };

  const renderStatusBadge = (status: string) => {
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
        </span>
      );
    }
    if (status === 'running' || status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5 animate-spin" /> Running
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
        <AlertTriangle className="w-3.5 h-3.5" /> Failed
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadHistory();
          }}
          className="flex-1 max-w-md relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by session name, keyword, or query..."
            className="w-full pl-10 pr-20 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold"
          >
            Filter
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="running">Running</option>
            <option value="failed">Failed</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-mono"
          />

          <button
            onClick={loadHistory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Search History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Search Name</th>
                <th className="py-3.5 px-4">Search Keyword</th>
                <th className="py-3.5 px-4">Search Query</th>
                <th className="py-3.5 px-4">Search Provider</th>
                <th className="py-3.5 px-4">Total Discovered</th>
                <th className="py-3.5 px-4">WordPress Domains</th>
                <th className="py-3.5 px-4">Date Created</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {history.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{item.name}</td>
                  <td className="py-3.5 px-4 text-slate-700">{item.keyword || '—'}</td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <code className="px-2 py-1 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] text-slate-700 block truncate">
                      {item.query_string || '—'}
                    </code>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">{item.provider}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {item.total_discovered}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                    {item.wordpress_count}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    {formatDateTime(item.created_at)}
                  </td>
                  <td className="py-3.5 px-4">{renderStatusBadge(item.status)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => navigate(`/explorer?task_id=${item.id}`)}
                        title="View Results in Domain Explorer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Results</span>
                      </button>

                      <button
                        onClick={() => handleRerun(item.id)}
                        disabled={rerunningId === item.id}
                        title="Re-run or Resume Search"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <Play
                          className={`w-3.5 h-3.5 ${
                            rerunningId === item.id ? 'animate-pulse text-brand-600' : ''
                          }`}
                        />
                      </button>

                      <button
                        onClick={() => handleExportTaskResults(item.id)}
                        title="Export Results to CSV"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id, item.name)}
                        title="Delete History Record"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No search history records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

