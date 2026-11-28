import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Cpu,
  Server,
  Layers,
  Code2,
  Puzzle,
  CheckCircle2,
  HelpCircle,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { formatDateTime } from '../utils/format';

const CATEGORIES = [
  { key: 'CMS', label: 'CMS Platforms', icon: Layers },
  { key: 'Server', label: 'Web Server & CDN Infrastructure', icon: Server },
  { key: 'Programming Languages', label: 'Programming Languages', icon: Code2 },
  { key: 'Frameworks and Libraries', label: 'Frameworks & Libraries', icon: Cpu },
  { key: 'WordPress Components', label: 'WordPress Core, Themes & Plugins', icon: Puzzle },
];

export const TechnologyPage: React.FC = () => {
  const navigate = useNavigate();

  const [data, setData] = useState<{
    total_detections: number;
    categorized: Record<string, any[]>;
    detections: any[];
  } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiRequest('/api/technologies/overview');
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const visibleCategories = CATEGORIES.filter(
    (c) => selectedCategory === 'ALL' || c.key === selectedCategory
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Technology Intelligence &amp; Stack Inventory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Evidence-backed technology profiling across your discovered domains. Strictly
            distinguishes direct confirmed detections from inferred platform dependencies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter technology or evidence..."
              className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            selectedCategory === 'ALL'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Categories ({data?.total_detections || 0} detections)
        </button>
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const count = data?.categorized?.[cat.key]?.length || 0;
          return (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                selectedCategory === cat.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>
                {cat.key} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          Loading technology intelligence catalog...
        </div>
      ) : (
        <div className="space-y-6">
          {visibleCategories.map((cat) => {
            const Icon = cat.icon;
            const items = (data?.categorized?.[cat.key] || []).filter(
              (item) =>
                !search.trim() ||
                item.name.toLowerCase().includes(search.toLowerCase()) ||
                item.sample_evidence.toLowerCase().includes(search.toLowerCase())
            );

            return (
              <div
                key={cat.key}
                className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-brand-50 text-brand-600 border border-brand-200">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{cat.label}</h3>
                      <p className="text-xs text-slate-500">
                        Category: <strong>{cat.key}</strong>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono font-semibold text-slate-700">
                    {items.length} unique technologies
                  </span>
                </div>

                {items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/30">
                          <th className="py-3 px-5">Technology Name</th>
                          <th className="py-3 px-4">Verification Type</th>
                          <th className="py-3 px-4">Confidence Level</th>
                          <th className="py-3 px-4">Observed Versions</th>
                          <th className="py-3 px-4">Detection Evidence</th>
                          <th className="py-3 px-4">Detected Domains</th>
                          <th className="py-3 px-5 text-right">Last Detected</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-xs">
                        {items.map((tech) => (
                          <tr key={tech.name} className="hover:bg-slate-50/80">
                            <td className="py-3.5 px-5 font-bold text-slate-900">{tech.name}</td>
                            <td className="py-3.5 px-4">
                              {tech.is_confirmed ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                                  <CheckCircle2 className="w-3 h-3" /> Confirmed
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                                  <HelpCircle className="w-3 h-3" /> Inferred
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200 font-medium">
                                {tech.confidence}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono">
                              {tech.versions_seen && tech.versions_seen.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {tech.versions_seen.map((v: string) => (
                                    <span
                                      key={v}
                                      className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px]"
                                    >
                                      v{v}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-slate-400">Undisclosed</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 max-w-xs">
                              <div
                                className="font-mono text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded border border-slate-200 truncate"
                                title={tech.sample_evidence}
                              >
                                {tech.sample_evidence}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1.5">
                                {tech.domains.slice(0, 3).map((d: any) => (
                                  <button
                                    key={d.id}
                                    onClick={() => navigate(`/domains/${d.id}`)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 hover:bg-brand-50 hover:text-brand-700 border border-slate-200 font-mono text-[11px] transition-colors"
                                  >
                                    <span>{d.domain}</span>
                                    <ArrowUpRight className="w-2.5 h-2.5" />
                                  </button>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-5 text-right font-mono text-slate-500">
                              {formatDateTime(tech.last_detected_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No technologies detected in this category matching your filter.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

