import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Download,
  Trash2,
  Eye,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Server,
  Lock,
  Unlock,
  FileSearch,
} from 'lucide-react';
import { apiRequest, downloadCsvExport } from '../services/api';
import { DomainSummary } from '../types';
import { WpStatusBadge, RiskBadge, HttpStatusBadge } from '../components/Badges';
import { DomainPreviewDrawer } from '../components/DomainPreviewDrawer';
import { formatRelativeTime } from '../utils/format';

const FILTERS = [
  { key: 'all', label: 'All Domains' },
  { key: 'wordpress', label: 'WordPress' },
  { key: 'non_wordpress', label: 'Non-WordPress' },
  { key: 'unknown', label: 'Unknown' },
  { key: 'high_confidence', label: 'High Confidence' },
  { key: 'failed', label: 'Failed Analysis' },
  { key: 'https_enabled', label: 'HTTPS Enabled' },
  { key: 'https_disabled', label: 'HTTPS Disabled' },
  { key: 'security_findings', label: 'Security Findings' },
];

export const ExplorerPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTaskId = searchParams.get('task_id');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);

  const [domains, setDomains] = useState<DomainSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [previewDomain, setPreviewDomain] = useState<DomainSummary | null>(null);
  const [scanningId, setScanningId] = useState<number | null>(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const fetchDomains = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        filter_type: filterType,
        sort_by: sortBy,
        sort_dir: sortDir,
        page: String(page),
        page_size: String(pageSize),
      });
      if (search.trim()) qs.set('search', search.trim());
      if (initialTaskId) qs.set('task_id', initialTaskId);

      const res = await apiRequest<{
        total: number;
        total_pages: number;
        domains: DomainSummary[];
      }>(`/api/domains?${qs.toString()}`);

      setDomains(res.domains);
      setTotal(res.total);
      setTotalPages(res.total_pages);
      if (previewDomain) {
        const updated = res.domains.find((d) => d.id === previewDomain.id);
        if (updated) setPreviewDomain(updated);
      }
    } catch (err) {
      console.error('Failed to fetch domains:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDomains();
  }, [filterType, sortBy, sortDir, page, initialTaskId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchDomains();
  };

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === domains.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(domains.map((d) => d.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSingleReanalyze = async (id: number) => {
    setScanningId(id);
    try {
      await apiRequest(`/api/domains/${id}/scan`, { method: 'POST' });
      await fetchDomains();
    } catch (err: any) {
      alert(err.message || 'Re-analysis failed.');
    } finally {
      setScanningId(null);
    }
  };

  const handleSingleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete domain '${name}' from workspace?`)) return;
    try {
      await apiRequest(`/api/domains/${id}`, { method: 'DELETE' });
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (previewDomain?.id === id) setPreviewDomain(null);
      await fetchDomains();
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleBulkReanalyze = async () => {
    if (selectedIds.length === 0) return;
    setBulkProcessing(true);
    try {
      await apiRequest('/api/domains/bulk-scan', {
        method: 'POST',
        body: JSON.stringify({ domain_ids: selectedIds }),
      });
      await fetchDomains();
    } catch (err: any) {
      alert(err.message || 'Bulk re-analysis failed.');
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkExport = async () => {
    if (selectedIds.length === 0) return;
    try {
      await downloadCsvExport({
        export_type: 'selected_domains',
        domain_ids: selectedIds,
      });
    } catch (err: any) {
      alert(err.message || 'Export failed.');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected domain(s)?`)) return;
    setBulkProcessing(true);
    try {
      await apiRequest('/api/domains/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ domain_ids: selectedIds }),
      });
      setSelectedIds([]);
      await fetchDomains();
    } catch (err: any) {
      alert(err.message || 'Bulk delete failed.');
    } finally {
      setBulkProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Search, Task Filter Indicator & Bulk Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by domain hostname or website title..."
              className="w-full pl-10 pr-20 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            {initialTaskId && (
              <button
                onClick={() => {
                  searchParams.delete('task_id');
                  setSearchParams(searchParams);
                }}
                className="px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold"
              >
                Filtered by Task #{initialTaskId} (Clear)
              </button>
            )}

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-700">
                  {selectedIds.length} selected
                </span>
                <button
                  onClick={handleBulkReanalyze}
                  disabled={bulkProcessing}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Bulk Re-analyze</span>
                </button>
                <button
                  onClick={handleBulkExport}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3 h-3" />
                  <span>Bulk Export</span>
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkProcessing}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            )}

            <button
              onClick={fetchDomains}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* 9 Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => {
                setFilterType(f.key);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                filterType === f.key
                  ? 'bg-brand-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comprehensive Domain Management Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={domains.length > 0 && selectedIds.length === domains.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded text-brand-600"
                  />
                </th>
                <th
                  onClick={() => toggleSort('domain')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>Domain</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('title')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>Website Title</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('wp_status')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>WordPress Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('wp_version')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>WP Version</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('http_status')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>HTTP</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('server_tech')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>Server</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-3">Technology</th>
                <th
                  onClick={() => toggleSort('security_risk')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>Security Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('last_scanned_at')}
                  className="py-3.5 px-3 cursor-pointer hover:text-slate-900"
                >
                  <div className="inline-flex items-center gap-1">
                    <span>Last Scanned</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {domains.map((dom) => (
                <tr
                  key={dom.id}
                  onClick={() => setPreviewDomain(dom)}
                  className="hover:bg-brand-50/30 cursor-pointer transition-colors"
                >
                  <td
                    className="py-3 px-4"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(dom.id)}
                      onChange={() => toggleSelectOne(dom.id)}
                      className="w-4 h-4 rounded text-brand-600"
                    />
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      {dom.https_available ? (
                        <span title="HTTPS Available" className="inline-flex">
                          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        </span>
                      ) : (
                        <span title="HTTP Only" className="inline-flex">
                          <Unlock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </span>
                      )}
                      <span className="font-mono font-semibold text-slate-900 hover:text-brand-600">
                        {dom.domain}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-3 max-w-[200px]">
                    <span className="truncate block text-slate-700" title={dom.title}>
                      {dom.title || '—'}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <WpStatusBadge
                      status={dom.wp_status}
                      confidence={dom.detection_confidence}
                    />
                  </td>

                  <td className="py-3 px-3 font-mono text-slate-700">
                    {dom.wp_version ? (
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-semibold">
                        v{dom.wp_version}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <HttpStatusBadge status={dom.http_status} />
                  </td>

                  <td className="py-3 px-3 font-mono text-slate-700">
                    <div className="inline-flex items-center gap-1">
                      <Server className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[110px]">{dom.server_tech}</span>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1 flex-wrap max-w-[170px]">
                      {(dom.technologies_preview || []).slice(0, 2).map((t, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-700 truncate max-w-[90px]"
                        >
                          {t}
                        </span>
                      ))}
                      {(dom.technologies_count || 0) > 2 && (
                        <span className="text-[10px] font-mono text-slate-500">
                          +{(dom.technologies_count || 0) - 2}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <RiskBadge
                      risk={dom.security_risk}
                      findingsCount={dom.security_findings_count}
                    />
                  </td>

                  <td className="py-3 px-3 font-mono text-slate-500">
                    {formatRelativeTime(dom.last_scanned_at)}
                  </td>

                  <td
                    className="py-3 px-4 text-right"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setPreviewDomain(dom)}
                        title="Quick Preview Drawer"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => navigate(`/domains/${dom.id}`)}
                        title="Open Complete Analysis"
                        className="p-1.5 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
                      >
                        <FileSearch className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleSingleReanalyze(dom.id)}
                        disabled={scanningId === dom.id}
                        title="Re-analyze domain"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            scanningId === dom.id ? 'animate-spin text-brand-600' : ''
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => handleSingleDelete(dom.id, dom.domain)}
                        title="Delete domain"
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {domains.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-400">
                    No domains matched your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <span className="font-semibold text-slate-900">{domains.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{total}</span> discovered domains
          </div>

          <div className="inline-flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Preview Drawer */}
      <DomainPreviewDrawer
        domain={previewDomain}
        onClose={() => setPreviewDomain(null)}
        onOpenFullAnalysis={(id) => navigate(`/domains/${id}`)}
        onReanalyze={handleSingleReanalyze}
        scanning={scanningId === previewDomain?.id}
      />
    </div>
  );
};

