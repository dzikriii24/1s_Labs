import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  History,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { GenericStatusBadge, HttpStatusBadge } from '../components/Badges';
import {
  AssessmentTargetRecord,
  BacklinkCheckLogRecord,
  BacklinkMonitorRecord,
} from '../types';
import { formatDateTime } from '../utils/format';

export const BacklinkMonitoringPage: React.FC = () => {
  const [summary, setSummary] = useState({
    total_monitored: 0,
    active_links: 0,
    missing_or_removed: 0,
    dofollow_count: 0,
    indexable_count: 0,
  });
  const [monitors, setMonitors] = useState<BacklinkMonitorRecord[]>([]);
  const [targets, setTargets] = useState<AssessmentTargetRecord[]>([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [loading, setLoading] = useState(true);
  const [checkingId, setCheckingId] = useState<number | null>(null);
  const [batchChecking, setBatchChecking] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Manual Monitor Modal
  const [addOpen, setAddOpen] = useState(false);
  const [domainId, setDomainId] = useState(0);
  const [sourceUrl, setSourceUrl] = useState('');
  const [destUrl, setDestUrl] = useState('');
  const [anchorText, setAnchorText] = useState('');
  const [adding, setAdding] = useState(false);

  // History Drawer
  const [historyTarget, setHistoryTarget] = useState<BacklinkMonitorRecord | null>(null);
  const [historyLogs, setHistoryLogs] = useState<BacklinkCheckLogRecord[]>([]);

  const loadMonitors = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('link_status', statusFilter);
      const [mRes, tRes] = await Promise.all([
        apiRequest<{ summary: typeof summary; monitors: BacklinkMonitorRecord[] }>(
          `/api/backlinks/monitors?${qs.toString()}`
        ),
        apiRequest<{ targets: AssessmentTargetRecord[] }>('/api/assessments/targets'),
      ]);
      setSummary(mRes.summary || summary);
      setMonitors(mRes.monitors || []);
      const tgts = tRes.targets || [];
      setTargets(tgts);
      if (tgts.length > 0 && !domainId) setDomainId(tgts[0].domain_id);
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to load backlink monitors.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitors();
  }, [statusFilter]);

  const handleCheckSingle = async (id: number) => {
    setCheckingId(id);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string }>(`/api/backlinks/monitors/${id}/check`, {
        method: 'POST',
      });
      setBanner({ type: 'success', text: res.message });
      await loadMonitors();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Backlink check failed.' });
    } finally {
      setCheckingId(null);
    }
  };

  const handleCheckAll = async () => {
    setBatchChecking(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/backlinks/monitors/check-all', {
        method: 'POST',
      });
      setBanner({ type: 'success', text: res.message });
      await loadMonitors();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Batch verification failed.' });
    } finally {
      setBatchChecking(false);
    }
  };

  const handleAddMonitor = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/backlinks/monitors', {
        method: 'POST',
        body: JSON.stringify({
          domain_id: domainId,
          source_url: sourceUrl.trim(),
          destination_url: destUrl.trim(),
          anchor_text: anchorText.trim(),
        }),
      });
      setAddOpen(false);
      setSourceUrl('');
      setDestUrl('');
      setAnchorText('');
      setBanner({ type: 'success', text: res.message });
      await loadMonitors();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to register backlink monitor.' });
    } finally {
      setAdding(false);
    }
  };

  const openHistoryDrawer = async (m: BacklinkMonitorRecord) => {
    setHistoryTarget(m);
    try {
      const res = await apiRequest<{ history: BacklinkCheckLogRecord[] }>(
        `/api/backlinks/monitors/${m.id}/history`
      );
      setHistoryLogs(res.history || []);
    } catch {
      setHistoryLogs([]);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return monitors;
    return monitors.filter(
      (m) =>
        m.source_url.toLowerCase().includes(q) ||
        m.destination_url.toLowerCase().includes(q) ||
        m.anchor_text.toLowerCase().includes(q) ||
        (m.domain || '').toLowerCase().includes(q)
    );
  }, [monitors, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Backlink Monitoring &amp; Change History</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tracks HTTP availability, outbound anchor preservation, link rel attributes (dofollow/nofollow/sponsored/ugc), and page indexability.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Monitor</span>
          </button>
          <button
            onClick={handleCheckAll}
            disabled={batchChecking || monitors.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${batchChecking ? 'animate-spin' : ''}`} />
            <span>{batchChecking ? 'Checking Links...' : 'Check All Backlinks Now'}</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Monitored', val: summary.total_monitored },
          { label: 'Active Links', val: summary.active_links },
          { label: 'Missing / HTTP Error', val: summary.missing_or_removed },
          { label: 'Dofollow Attribute', val: summary.dofollow_count },
          { label: 'Indexable Pages', val: summary.indexable_count },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
            <div className="text-[11px] font-semibold text-slate-500">{k.label}</div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-2">{k.val}</div>
          </div>
        ))}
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
          <button onClick={() => setBanner(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Filters */}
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
            placeholder="Filter source URL, destination URL, or anchor text..."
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
          <option value="all">All Link Statuses</option>
          <option value="Active">Active</option>
          <option value="Anchor Mismatch">Anchor Mismatch</option>
          <option value="Missing Link">Missing Link</option>
          <option value="HTTP Error">HTTP Error</option>
          <option value="Removed">Removed</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Monitors Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Source &amp; Destination</th>
                <th className="py-3.5 px-4">Anchor Text</th>
                <th className="py-3.5 px-4">HTTP</th>
                <th className="py-3.5 px-4">Link Status</th>
                <th className="py-3.5 px-4">Rel Attribute</th>
                <th className="py-3.5 px-4">Indexability &amp; Pub</th>
                <th className="py-3.5 px-4">Detected / Checked</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loading ? (
                <tr><td colSpan={8} className="py-10 text-center text-slate-400">Loading monitors...</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={8} className="py-10 text-center text-slate-400">No backlinks under monitoring yet.</td></tr>
              ) : (
                paged.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 max-w-xs space-y-0.5">
                      <a
                        href={m.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-semibold text-brand-600 hover:underline truncate max-w-full"
                      >
                        <span className="truncate">{m.source_url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <div className="font-mono text-[11px] text-slate-500 truncate">→ {m.destination_url}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">&ldquo;{m.anchor_text}&rdquo;</td>
                    <td className="py-3.5 px-4"><HttpStatusBadge status={m.http_status} /></td>
                    <td className="py-3.5 px-4"><GenericStatusBadge status={m.link_status} /></td>
                    <td className="py-3.5 px-4"><GenericStatusBadge status={m.rel_attribute || 'unknown'} /></td>
                    <td className="py-3.5 px-4 space-y-1">
                      <div><GenericStatusBadge status={m.indexability_status} /></div>
                      <div className="text-[10px] text-slate-500 capitalize">Pub: {m.publication_status}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                      <div>First: {m.first_detected_at ? formatDateTime(m.first_detected_at) : 'Pending'}</div>
                      <div>Last: {m.last_checked_at ? formatDateTime(m.last_checked_at) : '—'}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleCheckSingle(m.id)}
                        disabled={checkingId === m.id}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                        title="Check HTTP Now"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-brand-600 ${checkingId === m.id ? 'animate-spin' : ''}`} />
                      </button>
                      <button
                        onClick={() => openHistoryDrawer(m)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                        title="Check Change History"
                      >
                        <History className="w-3.5 h-3.5 text-slate-600" />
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
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Add Monitor Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Register Backlink Monitor</h3>
              <button onClick={() => setAddOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddMonitor} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Host Website</label>
                <select
                  value={domainId}
                  onChange={(e) => setDomainId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {targets.map((t) => (
                    <option key={t.domain_id} value={t.domain_id}>{t.domain}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Source Article URL *</label>
                <input type="url" required value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://example.com/security-guide" className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destination URL *</label>
                <input type="url" required value={destUrl} onChange={(e) => setDestUrl(e.target.value)} placeholder="https://1slabs.my.id/" className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expected Anchor Text *</label>
                <input type="text" required value={anchorText} onChange={(e) => setAnchorText(e.target.value)} placeholder="1sLabs Security" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAddOpen(false)} className="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={adding} className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50">{adding ? 'Checking...' : 'Add & Check Now'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Check History Drawer */}
      {historyTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl border-l border-slate-200 p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Backlink Change History</h3>
                <p className="font-mono text-[11px] text-slate-500 break-all">{historyTarget.source_url}</p>
              </div>
              <button onClick={() => setHistoryTarget(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2.5">
              {historyLogs.length === 0 ? (
                <div className="py-8 text-center text-slate-400">No verification checks logged yet.</div>
              ) : (
                historyLogs.map((h) => (
                  <div key={h.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <GenericStatusBadge status={h.link_status} />
                        <HttpStatusBadge status={h.http_status} />
                        <GenericStatusBadge status={h.rel_attribute || 'unknown'} />
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {h.checked_at ? formatDateTime(h.checked_at) : '—'}
                      </span>
                    </div>
                    <div className="text-slate-700">{h.change_note}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      Indexability: {h.indexability_status} · Anchor match: {h.anchor_found ? 'Yes' : 'No'} · {h.response_time_ms}ms
                    </div>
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

