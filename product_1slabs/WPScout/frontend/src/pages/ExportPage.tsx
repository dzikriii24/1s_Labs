import React, { useState, useEffect } from 'react';
import {
  Download,
  FileSpreadsheet,
  ShieldCheck,
  CheckSquare,
  Square,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { apiRequest, downloadCsvExport } from '../services/api';
import { DomainSummary } from '../types';

const EXPORT_PRESETS = [
  {
    key: 'all_domains',
    label: 'All Discovered Domains',
    desc: 'Complete domain inventory including WordPress & non-WordPress sites.',
    colGroup: 'domain_columns',
  },
  {
    key: 'wordpress_only',
    label: 'WordPress Domains Only',
    desc: 'Strictly domains identified as running WordPress CMS.',
    colGroup: 'domain_columns',
  },
  {
    key: 'non_wordpress',
    label: 'Non-WordPress Domains',
    desc: 'Websites running custom or alternative non-WordPress stacks.',
    colGroup: 'domain_columns',
  },
  {
    key: 'selected_domains',
    label: 'Custom Selected Domains',
    desc: 'Pick specific target domains from your workspace inventory.',
    colGroup: 'domain_columns',
  },
  {
    key: 'security_findings',
    label: 'Security Findings & CVE Report',
    desc: 'Passive security posture observations and public CVE advisory matches.',
    colGroup: 'security_columns',
  },
  {
    key: 'technology_inventory',
    label: 'Technology Stack Inventory',
    desc: 'Categorized CMS, server, runtime, framework, and plugin detections.',
    colGroup: 'technology_columns',
  },
  {
    key: 'access_audit',
    label: 'Access Intelligence & Security Audit',
    desc: 'Authorized website governance, login endpoint availability, connection status, and security risk summary (passwords excluded).',
    colGroup: 'access_columns',
  },
];

export const ExportPage: React.FC = () => {
  const [exportType, setExportType] = useState<string>(() => {
    const preset = new URLSearchParams(window.location.search).get('preset');
    return preset &&
      ['all_domains', 'wordpress_only', 'security_findings', 'technology_inventory', 'access_audit'].includes(
        preset
      )
      ? preset
      : 'all_domains';
  });
  const [availableCols, setAvailableCols] = useState<Record<string, { key: string; label: string }[]>>({
    domain_columns: [],
    security_columns: [],
    technology_columns: [],
    access_columns: [],
  });
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [allDomains, setAllDomains] = useState<DomainSummary[]>([]);
  const [selectedDomainIds, setSelectedDomainIds] = useState<number[]>([]);

  const [previewHeaders, setPreviewHeaders] = useState<{ key: string; label: string }[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [totalRows, setTotalRows] = useState<number>(0);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);
  const [downloading, setDownloading] = useState<boolean>(false);

  const currentColGroup =
    EXPORT_PRESETS.find((p) => p.key === exportType)?.colGroup || 'domain_columns';

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [colRes, domRes] = await Promise.all([
          apiRequest('/api/export/columns'),
          apiRequest<{ domains: DomainSummary[] }>('/api/domains?page_size=100'),
        ]);
        setAvailableCols(colRes);
        setAllDomains(domRes.domains);
        setSelectedDomainIds(domRes.domains.slice(0, 5).map((d) => d.id));
        if (colRes.domain_columns) {
          setSelectedColumns(colRes.domain_columns.map((c: any) => c.key));
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadMetadata();
  }, []);

  // Update selected columns when switching between domain/security/technology export types
  useEffect(() => {
    const groupCols = availableCols[currentColGroup] || [];
    if (groupCols.length > 0) {
      setSelectedColumns(groupCols.map((c) => c.key));
    }
  }, [currentColGroup, availableCols]);

  const loadPreview = async () => {
    if (selectedColumns.length === 0) return;
    setLoadingPreview(true);
    try {
      const res = await apiRequest('/api/export/csv', {
        method: 'POST',
        body: JSON.stringify({
          export_type: exportType,
          domain_ids: exportType === 'selected_domains' ? selectedDomainIds : undefined,
          columns: selectedColumns,
          preview_only: true,
        }),
      });
      setPreviewHeaders(res.headers);
      setPreviewRows(res.preview_rows);
      setTotalRows(res.total_rows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPreview(false);
    }
  };

  useEffect(() => {
    if (selectedColumns.length > 0) {
      loadPreview();
    }
  }, [exportType, selectedColumns, selectedDomainIds]);

  const toggleColumn = (key: string) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
    );
  };

  const handleDownload = async () => {
    if (selectedColumns.length === 0) {
      alert('Please select at least one column to export.');
      return;
    }
    setDownloading(true);
    try {
      await downloadCsvExport({
        export_type: exportType,
        domain_ids: exportType === 'selected_domains' ? selectedDomainIds : undefined,
        columns: selectedColumns,
      });
    } catch (err: any) {
      alert(err.message || 'CSV export failed.');
    } finally {
      setDownloading(false);
    }
  };

  const activeColumnList = availableCols[currentColGroup] || [];

  return (
    <div className="space-y-6">
      {/* Top Info Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              CSV Export Center &amp; Schema Customizer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Generate clean, structured CSV reports with customizable column selection and
              automatic spreadsheet formula injection escaping (<code>=</code>, <code>+</code>,{' '}
              <code>-</code>, <code>@</code> protection).
            </p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading || selectedColumns.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Generating CSV...' : `Download CSV (${totalRows} rows)`}</span>
        </button>
      </div>

      {/* Dataset Type Selection & Column Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Export Type Selector */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-4">
          <h3 className="text-sm font-bold text-slate-900">1. Select Dataset Scope</h3>
          <div className="space-y-2.5">
            {EXPORT_PRESETS.map((preset) => (
              <div
                key={preset.key}
                onClick={() => setExportType(preset.key)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  exportType === preset.key
                    ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{preset.label}</span>
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      exportType === preset.key
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {exportType === preset.key && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{preset.desc}</p>
              </div>
            ))}
          </div>

          {exportType === 'selected_domains' && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-800">
                Choose Target Domains ({selectedDomainIds.length} selected)
              </div>
              <div className="max-h-44 overflow-y-auto space-y-1 p-2 rounded-xl bg-slate-50 border border-slate-200">
                {allDomains.map((d) => (
                  <label
                    key={d.id}
                    className="flex items-center gap-2 px-2 py-1 rounded hover:bg-white text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedDomainIds.includes(d.id)}
                      onChange={() =>
                        setSelectedDomainIds((prev) =>
                          prev.includes(d.id)
                            ? prev.filter((id) => id !== d.id)
                            : [...prev, d.id]
                        )
                      }
                      className="rounded text-brand-600"
                    />
                    <span className="font-mono text-slate-800">{d.domain}</span>
                    <span className="text-[10px] text-slate-400">({d.wp_status})</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 7 Cols: Column Selector */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  2. Customize Included CSV Columns ({selectedColumns.length} of{' '}
                  {activeColumnList.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Select which fields should be included in the exported file
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedColumns(activeColumnList.map((c) => c.key))}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Select All
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => setSelectedColumns([activeColumnList[0]?.key || 'domain'])}
                  className="text-xs font-semibold text-slate-500 hover:underline"
                >
                  Minimal
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {activeColumnList.map((col) => {
                const checked = selectedColumns.includes(col.key);
                return (
                  <button
                    type="button"
                    key={col.key}
                    onClick={() => toggleColumn(col.key)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-xs transition-colors ${
                      checked
                        ? 'bg-brand-50/60 border-brand-300 text-brand-900 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="truncate">{col.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Spreadsheet Formula Injection Protection Active:</strong> Cell values
              beginning with <code>=</code>, <code>+</code>, <code>-</code>, or <code>@</code> are
              automatically escaped before CSV serialization.
            </span>
          </div>

          {exportType === 'access_audit' && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Plaintext Secret Export Disabled:</strong> Stored WordPress credentials and
                vault passwords are strictly excluded from CSV reports. Use expiring single-view
                handovers inside the Credential Vault when transferring authorized secrets.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live Export Preview Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-brand-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                3. Live CSV Export Preview ({totalRows} total matching records)
              </h3>
              <p className="text-xs text-slate-500">
                Showing up to 15 preview rows with your selected columns
              </p>
            </div>
          </div>
          <button
            onClick={loadPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPreview ? 'animate-spin' : ''}`} />
            <span>Refresh Preview</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {previewHeaders.map((h) => (
                  <th key={h.key} className="py-3 px-4 whitespace-nowrap">
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs font-mono">
              {previewRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80">
                  {previewHeaders.map((h) => (
                    <td
                      key={h.key}
                      className="py-2.5 px-4 max-w-[220px] truncate text-slate-700"
                      title={row[h.key]}
                    >
                      {row[h.key] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
              {previewRows.length === 0 && (
                <tr>
                  <td
                    colSpan={Math.max(1, previewHeaders.length)}
                    className="py-8 text-center text-slate-400 font-sans"
                  >
                    No records available for preview.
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

