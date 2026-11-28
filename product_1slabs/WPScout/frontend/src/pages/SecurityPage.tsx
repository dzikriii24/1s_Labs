import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  RefreshCw,
  ScanSearch,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { apiRequest } from '../services/api';
import { GenericStatusBadge, RiskBadge } from '../components/Badges';
import { AssessmentRunRecord, SecurityFindingRecord } from '../types';
import { formatDateTime, formatRelativeTime } from '../utils/format';

const SEVERITY_OPTIONS = ['All', 'Critical', 'High', 'Medium', 'Low', 'Informational'];
const FINDING_STATUS_OPTIONS = ['All', 'Open', 'Validated', 'Mitigated', 'Accepted Risk'];
const SEV_COLORS: Record<string, string> = {
  Critical: '#e11d48',
  High: '#ea580c',
  Medium: '#d97706',
  Low: '#2563eb',
  Informational: '#10b981',
};

export const SecurityPage: React.FC = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_scanned_websites: 0,
    total_vulnerabilities: 0,
    critical_vulnerabilities: 0,
    high_vulnerabilities: 0,
    successful_validations: 0,
    failed_validations: 0,
  });
  const [riskDist, setRiskDist] = useState<{ name: string; count: number }[]>([]);
  const [findings, setFindings] = useState<SecurityFindingRecord[]>([]);
  const [recentActivity, setRecentActivity] = useState<AssessmentRunRecord[]>([]);

  const [severity, setSeverity] = useState('All');
  const [findingStatus, setFindingStatus] = useState('All');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'severity' | 'domain' | 'detected_at'>('detected_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [loading, setLoading] = useState(true);
  const [selectedFinding, setSelectedFinding] = useState<SecurityFindingRecord | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (severity !== 'All') qs.set('severity', severity);
      if (findingStatus !== 'All') qs.set('status', findingStatus);
      if (domainFilter !== 'all') qs.set('domain_id', domainFilter);
      if (dateFrom) qs.set('date_from', dateFrom);
      if (dateTo) qs.set('date_to', dateTo);

      const res = await apiRequest<any>(`/api/assessments/overview?${qs.toString()}`);
      setStats(res.statistics || stats);
      setRiskDist(res.risk_distribution || []);
      setFindings(res.findings || []);
      setRecentActivity(res.recent_assessment_activity || []);
      setPage(1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [severity, findingStatus, domainFilter, dateFrom, dateTo]);

  const uniqueDomains = useMemo(() => {
    const map = new Map<number, string>();
    findings.forEach((f) => {
      if (f.domain_id && f.domain) map.set(f.domain_id, f.domain);
    });
    return Array.from(map.entries());
  }, [findings]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = findings.filter((f) => {
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        (f.domain || '').toLowerCase().includes(q) ||
        (f.cve_id || '').toLowerCase().includes(q) ||
        f.affected_component.toLowerCase().includes(q)
      );
    });

    const rank: Record<string, number> = {
      Critical: 5,
      High: 4,
      Medium: 3,
      Low: 2,
      Informational: 1,
      Unknown: 0,
    };
    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'severity') {
        cmp = (rank[a.severity] || 0) - (rank[b.severity] || 0);
      } else if (sortBy === 'domain') {
        cmp = (a.domain || '').localeCompare(b.domain || '');
      } else {
        cmp = (a.detected_at || '').localeCompare(b.detected_at || '');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [findings, search, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const pagedFindings = filteredAndSorted.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (col: 'severity' | 'domain' | 'detected_at') => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const handleUpdateFindingStatus = async (findingId: number, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await apiRequest(`/api/assessments/findings/${findingId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ finding_status: newStatus }),
      });
      setFindings((prev) =>
        prev.map((item) => (item.id === findingId ? { ...item, finding_status: newStatus } : item))
      );
      if (selectedFinding?.id === findingId) {
        setSelectedFinding({ ...selectedFinding, finding_status: newStatus });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update finding status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const kpis = [
    {
      label: 'Total Scanned Websites',
      value: stats.total_scanned_websites,
      cls: 'text-brand-600 bg-brand-50 border-brand-200',
    },
    {
      label: 'Total Vulnerabilities',
      value: stats.total_vulnerabilities,
      cls: 'text-slate-700 bg-slate-100 border-slate-200',
    },
    {
      label: 'Critical Vulnerabilities',
      value: stats.critical_vulnerabilities,
      cls: 'text-rose-700 bg-rose-50 border-rose-200',
    },
    {
      label: 'High Risk Findings',
      value: stats.high_vulnerabilities,
      cls: 'text-orange-700 bg-orange-50 border-orange-200',
    },
    {
      label: 'Successful Validations',
      value: stats.successful_validations,
      cls: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Failed Validations',
      value: stats.failed_validations,
      cls: 'text-amber-700 bg-amber-50 border-amber-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Security Overview &amp; Vulnerability Assessment Dashboard
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
              Centralized risk visibility combining authorized vulnerability assessments, CVE matching,
              exposure evidence, and isolated WordPress validation lab outcomes.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/security/scanner"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shadow-sm"
          >
            <ScanSearch className="w-3.5 h-3.5" />
            <span>Open Vulnerability Scanner</span>
          </Link>
          <Link
            to="/security/lab"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FlaskConical className="w-3.5 h-3.5 text-brand-600" />
            <span>Exploit Validation Lab</span>
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
            <div className="text-[11px] font-semibold text-slate-500">{k.label}</div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-2xl font-bold font-mono text-slate-900">{k.value}</span>
              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${k.cls}`}>
                Live
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Risk Distribution Chart + Recent Assessment Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Severity &amp; Risk Distribution</h3>
            <span className="text-xs text-slate-400">From database findings</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDist}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {riskDist.map((entry) => (
                    <Cell key={entry.name} fill={SEV_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-brand-600" />
              <span>Recent Assessment Activity</span>
            </h3>
            <Link to="/security/history" className="text-xs font-semibold text-brand-600 hover:underline">
              Full History
            </Link>
          </div>
          <div className="space-y-2.5 overflow-y-auto max-h-56">
            {recentActivity.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No deep vulnerability assessment runs executed yet. Launch a scan on an authorized website.
              </div>
            ) : (
              recentActivity.map((run) => (
                <div
                  key={run.id}
                  onClick={() => navigate('/security/history')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-mono font-semibold text-slate-900">{run.domain}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {run.total_findings} findings · Critical: {run.critical_count} · {run.current_step}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <GenericStatusBadge status={run.status} />
                    <RiskBadge risk={run.overall_risk} />
                    <span className="text-[11px] text-slate-400">
                      {run.created_at ? formatRelativeTime(run.created_at) : ''}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Search</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title, CVE-2024-..., component..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Severity</label>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {SEVERITY_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
          <select
            value={findingStatus}
            onChange={(e) => setFindingStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {FINDING_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Date From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Website</label>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="all">All Targets</option>
              {uniqueDomains.map(([id, dom]) => (
                <option key={id} value={String(id)}>{dom}</option>
              ))}
            </select>
          </div>
          <button
            onClick={loadOverview}
            title="Refresh"
            className="self-end p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Findings Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">
                  <button onClick={() => toggleSort('severity')} className="inline-flex items-center gap-1 hover:text-slate-800">
                    <span>Severity</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">
                  <button onClick={() => toggleSort('domain')} className="inline-flex items-center gap-1 hover:text-slate-800">
                    <span>Website</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Vulnerability / Posture Finding</th>
                <th className="py-3.5 px-4">CVE</th>
                <th className="py-3.5 px-4">Component</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">
                  <button onClick={() => toggleSort('detected_at')} className="inline-flex items-center gap-1 hover:text-slate-800">
                    <span>Detected</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">Loading assessment findings...</td>
                </tr>
              ) : pagedFindings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">No findings matched selected filters.</td>
                </tr>
              ) : (
                pagedFindings.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => setSelectedFinding(f)}
                    className="hover:bg-slate-50/90 cursor-pointer"
                  >
                    <td className="py-3.5 px-4"><RiskBadge risk={f.severity} /></td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">{f.domain}</td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="font-semibold text-slate-900 truncate">{f.title}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{f.description}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {f.cve_id ? (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                          {f.cve_id}
                        </span>
                      ) : (
                        <span className="text-slate-400">Posture</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{f.affected_component}</td>
                    <td className="py-3.5 px-4"><GenericStatusBadge status={f.finding_status || 'Open'} /></td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {f.detected_at ? formatDateTime(f.detected_at) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFinding(f);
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

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {(page - 1) * pageSize + (pagedFindings.length ? 1 : 0)}–{(page - 1) * pageSize + pagedFindings.length} of {filteredAndSorted.length} findings
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono font-semibold text-slate-700">{page} / {totalPages}</span>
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

      {/* Finding Detail Drawer */}
      {selectedFinding && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4 sticky top-0 bg-white">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <RiskBadge risk={selectedFinding.severity} />
                  {selectedFinding.cve_id && (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs font-bold">
                      {selectedFinding.cve_id}
                    </span>
                  )}
                  <GenericStatusBadge status={selectedFinding.finding_status || 'Open'} />
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-2">{selectedFinding.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Target: <span className="font-mono font-semibold">{selectedFinding.domain}</span> · Component: {selectedFinding.affected_component}
                </p>
              </div>
              <button
                onClick={() => setSelectedFinding(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 text-xs flex-1">
              <div>
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">Technical Description</h4>
                <p className="text-slate-700 leading-relaxed">{selectedFinding.description}</p>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">Potential Impact</h4>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 leading-relaxed">
                  {selectedFinding.potential_impact || 'Moderate operational exposure depending on deployment hardening.'}
                </div>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">Observed Technical Evidence</h4>
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] whitespace-pre-wrap break-all">
                  {selectedFinding.evidence || selectedFinding.description}
                </pre>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">Recommended Remediation</h4>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium leading-relaxed">
                  {selectedFinding.remediation}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Detected Version</span>
                  <div className="font-mono font-semibold text-slate-800 mt-0.5">{selectedFinding.detected_version || 'N/A'}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Detection Timestamp</span>
                  <div className="font-semibold text-slate-800 mt-0.5">
                    {selectedFinding.detected_at ? formatDateTime(selectedFinding.detected_at) : '—'}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Update Assessment Finding Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Open', 'Validated', 'Mitigated', 'Accepted Risk'].map((st) => (
                    <button
                      key={st}
                      disabled={updatingStatus}
                      onClick={() => handleUpdateFindingStatus(selectedFinding.id, st)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        (selectedFinding.finding_status || 'Open') === st
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              {selectedFinding.reference_url ? (
                <a
                  href={selectedFinding.reference_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                >
                  <span>Official Advisory Reference</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span />
              )}
              <button
                onClick={() => {
                  const domId = selectedFinding.domain_id;
                  const fId = selectedFinding.id;
                  setSelectedFinding(null);
                  navigate(`/security/lab?domain_id=${domId || ''}&finding_id=${fId}`);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Validate in Isolated Sandbox</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
