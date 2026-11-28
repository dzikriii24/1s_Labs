import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  History,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { GenericStatusBadge, RiskBadge } from '../components/Badges';
import { AssessmentRunRecord } from '../types';
import { formatDateTime } from '../utils/format';

export const AssessmentHistoryPage: React.FC = () => {
  const [runs, setRuns] = useState<AssessmentRunRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState<{ run: AssessmentRunRecord; findings: any[] } | null>(null);

  const loadRuns = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      const res = await apiRequest<{ runs: AssessmentRunRecord[] }>(`/api/assessments/runs?${qs.toString()}`);
      setRuns(res.runs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRuns();
  }, [statusFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return runs;
    return runs.filter(
      (r) =>
        (r.domain || '').toLowerCase().includes(q) ||
        (r.current_step || '').toLowerCase().includes(q) ||
        r.overall_risk.toLowerCase().includes(q)
    );
  }, [runs, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openRunDetail = async (runId: number) => {
    try {
      const res = await apiRequest<{ assessment_run: AssessmentRunRecord; findings: any[] }>(
        `/api/assessments/runs/${runId}`
      );
      setDetailModal({ run: res.assessment_run, findings: res.findings || [] });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Assessment History</h2>
            <p className="text-xs text-slate-500">
              Complete log of vulnerability assessment executions, severity counts, and stack snapshots.
            </p>
          </div>
        </div>
        <button
          onClick={loadRuns}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by website or step..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="running">Running</option>
          <option value="queued">Queued</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Run ID</th>
                <th className="py-3.5 px-4">Target Website</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Stack Snapshot</th>
                <th className="py-3.5 px-4">Findings Breakdown</th>
                <th className="py-3.5 px-4">Overall Risk</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4 text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">Loading history...</td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">No assessment runs found.</td>
                </tr>
              ) : (
                paged.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => openRunDetail(r.id)}
                    className="hover:bg-slate-50/80 cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-600">#{r.id}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{r.domain}</td>
                    <td className="py-3.5 px-4"><GenericStatusBadge status={r.status} /></td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {r.wp_version_snapshot ? `WP ${r.wp_version_snapshot}` : 'WP —'} · {r.server_info_snapshot || '—'}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-bold text-slate-900">{r.total_findings}</span>{' '}
                      <span className="text-[11px] text-slate-500">
                        (C:{r.critical_count} H:{r.high_count} M:{r.medium_count})
                      </span>
                    </td>
                    <td className="py-3.5 px-4"><RiskBadge risk={r.overall_risk} /></td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                      {r.created_at ? formatDateTime(r.created_at) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openRunDetail(r.id);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-brand-600 hover:bg-brand-50"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {detailModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assessment Run #{detailModal.run.id} — {detailModal.run.domain}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Modules: {detailModal.run.checks_executed.join(', ')}
                </p>
              </div>
              <button onClick={() => setDetailModal(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-xs">
              {detailModal.findings.length === 0 ? (
                <div className="py-6 text-center text-slate-400">No findings recorded on this run.</div>
              ) : (
                detailModal.findings.map((f) => (
                  <div key={f.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{f.title}</span>
                      <RiskBadge risk={f.severity} />
                    </div>
                    <div className="text-slate-600">{f.description}</div>
                    {f.evidence && (
                      <div className="font-mono text-[11px] text-slate-700 bg-white px-2.5 py-1 rounded border border-slate-200">
                        {f.evidence}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

