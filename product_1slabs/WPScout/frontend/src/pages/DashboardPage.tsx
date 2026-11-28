import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  CheckCircle2,
  XCircle,
  Clock,
  Activity,
  ShieldAlert,
  Compass,
  RefreshCw,
  ArrowUpRight,
  Server,
  Cpu,
  History,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { apiRequest } from '../services/api';
import {
  DashboardStatistics,
  ActivitySeriesPoint,
  DomainSummary,
  ActivityLogRecord,
} from '../types';
import { WpStatusBadge, HttpStatusBadge } from '../components/Badges';
import { formatRelativeTime } from '../utils/format';

const BAR_COLORS = ['#2563eb', '#3b82f6', '#0ea5e9', '#6366f1', '#0284c7', '#1d4ed8', '#64748b'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStatistics | null>(null);
  const [activityDays, setActivityDays] = useState<number>(7);
  const [activitySeries, setActivitySeries] = useState<ActivitySeriesPoint[]>([]);
  const [recentDomains, setRecentDomains] = useState<DomainSummary[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityLogRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scanningId, setScanningId] = useState<number | null>(null);

  const loadDashboard = async (days = activityDays) => {
    setLoading(true);
    try {
      const [statsRes, actRes, recRes] = await Promise.all([
        apiRequest<DashboardStatistics>('/api/dashboard/statistics'),
        apiRequest<{ days: number; series: ActivitySeriesPoint[] }>(
          `/api/dashboard/activity?days=${days}`
        ),
        apiRequest<{
          recent_discoveries: DomainSummary[];
          recent_activities: ActivityLogRecord[];
        }>('/api/dashboard/recent'),
      ]);
      setStats(statsRes);
      setActivitySeries(actRes.series);
      setRecentDomains(recRes.recent_discoveries);
      setRecentActivities(recRes.recent_activities);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(activityDays);
  }, [activityDays]);

  const handleQuickScan = async (domainId: number) => {
    setScanningId(domainId);
    try {
      await apiRequest(`/api/domains/${domainId}/scan`, { method: 'POST' });
      await loadDashboard(activityDays);
    } catch (err: any) {
      alert(err.message || 'Scan failed');
    } finally {
      setScanningId(null);
    }
  };

  const statCards = [
    {
      label: 'Total Domains Discovered',
      value: stats?.total_domains ?? 0,
      icon: Globe,
      color: 'text-brand-600 bg-brand-50 border-brand-200/70',
      sub: 'Normalized unique hostnames',
    },
    {
      label: 'WordPress Websites',
      value: stats?.wordpress_websites ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
      sub: 'Multi-indicator verified WP',
    },
    {
      label: 'Non-WordPress Websites',
      value: stats?.non_wordpress_websites ?? 0,
      icon: XCircle,
      color: 'text-slate-600 bg-slate-100 border-slate-200',
      sub: 'Alternative CMS or custom stack',
    },
    {
      label: 'Pending Analysis',
      value: stats?.pending_analysis ?? 0,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 border-amber-200/70',
      sub: 'Queued for HTTP inspection',
    },
    {
      label: 'Successfully Analyzed',
      value: stats?.successfully_analyzed ?? 0,
      icon: Activity,
      color: 'text-blue-600 bg-blue-50 border-blue-200/70',
      sub: 'Completed technology profiling',
    },
    {
      label: 'Potential Security Findings',
      value: stats?.potential_security_findings ?? 0,
      icon: ShieldAlert,
      color: 'text-rose-600 bg-rose-50 border-rose-200/70',
      sub: 'Passive posture & CVE matches',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold">
              WPScout Intelligence Overview
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            WordPress Discovery &amp; Technology Stack Telemetry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time metrics calculated from your workspace domain inventory and passive HTTP
            analysis history.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadDashboard(activityDays)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => navigate('/discovery')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-xs font-semibold text-white hover:bg-brand-700 shadow-sm transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>New Discovery</span>
          </button>
        </div>
      </div>

      {/* 6 Dynamic Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 leading-snug">
                  {card.label}
                </span>
                <div className={`p-2 rounded-xl border shrink-0 ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold text-slate-900 font-mono">{card.value}</div>
                <div className="text-[11px] text-slate-400 mt-1">{card.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row: A. Discovery Activity & B. Technology Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* A. Discovery Activity Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Discovery Activity Over Time</h3>
              <p className="text-xs text-slate-500">
                Total domains discovered vs confirmed WordPress installations
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start">
              {[
                { label: 'Last 7 days', value: 7 },
                { label: 'Last 30 days', value: 30 },
                { label: 'Last 90 days', value: 90 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setActivityDays(opt.value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    activityDays === opt.value
                      ? 'bg-white text-brand-700 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activitySeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDiscovered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorWp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="discovered"
                  name="Total Discovered"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDiscovered)"
                />
                <Area
                  type="monotone"
                  dataKey="wordpress"
                  name="WordPress"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorWp)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Technology Distribution Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Technology Distribution</h3>
              <p className="text-xs text-slate-500">
                Detected CMS, web servers &amp; runtime footprint
              </p>
            </div>
            <button
              onClick={() => navigate('/technology')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats?.technology_distribution || []}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={80}
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Domains Detected" radius={[0, 6, 6, 0]} barSize={20}>
                  {(stats?.technology_distribution || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: C. Recent Discoveries & D. Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* C. Recent Discoveries Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Discoveries</h3>
              <p className="text-xs text-slate-500">
                Latest discovered and analyzed domains in workspace
              </p>
            </div>
            <button
              onClick={() => navigate('/explorer')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
            >
              <span>Open Explorer</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4">WordPress Status</th>
                  <th className="py-3 px-4">HTTP Status</th>
                  <th className="py-3 px-4">Detected Server</th>
                  <th className="py-3 px-4">Last Scanned</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {recentDomains.map((dom) => (
                  <tr
                    key={dom.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        onClick={() => navigate(`/domains/${dom.id}`)}
                        className="font-mono font-semibold text-slate-900 hover:text-brand-600 text-left block"
                      >
                        {dom.domain}
                      </button>
                      <span className="text-[11px] text-slate-400 truncate block max-w-[200px]">
                        {dom.title}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <WpStatusBadge
                        status={dom.wp_status}
                        confidence={dom.detection_confidence}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <HttpStatusBadge status={dom.http_status} />
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700">
                        <Server className="w-3.5 h-3.5 text-slate-400" />
                        {dom.server_tech || 'Unknown'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {formatRelativeTime(dom.last_scanned_at)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleQuickScan(dom.id)}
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
                          onClick={() => navigate(`/domains/${dom.id}`)}
                          className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 font-semibold text-xs transition-colors"
                        >
                          Inspect
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {recentDomains.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No domains discovered yet. Start a discovery task to populate your workspace.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* D. Recent Activities Feed */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-card flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Activities</h3>
              <p className="text-xs text-slate-500">Live workspace operational event stream</p>
            </div>
            <History className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-5 flex-1 overflow-y-auto space-y-4 max-h-[420px]">
            {recentActivities.map((act) => {
              const dotColor =
                act.status === 'success'
                  ? 'bg-emerald-500'
                  : act.status === 'warning'
                  ? 'bg-amber-500'
                  : act.status === 'error'
                  ? 'bg-rose-500'
                  : 'bg-brand-600';

              return (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 truncate">{act.title}</span>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {formatRelativeTime(act.created_at)}
                      </span>
                    </div>
                    {act.details && (
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {act.details}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            {recentActivities.length === 0 && (
              <div className="text-xs text-slate-400 text-center py-8">
                No recent operations logged.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

