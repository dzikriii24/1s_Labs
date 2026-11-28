import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Upload,
  Sliders,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileText,
  ArrowRight,
  Search,
  Globe,
  Shield,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { DiscoveryTaskRecord } from '../types';

const KEYWORD_PRESETS = [
  { label: 'Educational institutions', keyword: 'education' },
  { label: 'Universities', keyword: 'university' },
  { label: 'Hospitals', keyword: 'hospital' },
  { label: 'Company websites', keyword: 'company' },
  { label: 'Organization websites', keyword: 'foundation' },
];

const TLD_OPTIONS = [
  '',
  '.com',
  '.net',
  '.org',
  '.id',
  '.ac.id',
  '.go.id',
  '.sch.id',
  '.co.id',
  '.or.id',
];

const OPERATOR_PRESETS = [
  { label: 'Default / Broad Match', value: '' },
  { label: 'inurl:wp-content', value: 'inurl:wp-content' },
  { label: 'inurl:wp-includes', value: 'inurl:wp-includes' },
  { label: 'intitle:"WordPress"', value: 'intitle:"WordPress"' },
  { label: 'site: operator', value: 'site:' },
];

export const DiscoveryPage: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'keyword' | 'import' | 'query_builder'>('keyword');

  // Discovery Method A & C state
  const [taskName, setTaskName] = useState('');
  const [keyword, setKeyword] = useState('university');
  const [operator, setOperator] = useState('inurl:wp-content');
  const [selectedTld, setSelectedTld] = useState('.ac.id');
  const [customTld, setCustomTld] = useState('');
  const [excludedKeywords, setExcludedKeywords] = useState('');
  const [customQuery, setCustomQuery] = useState('');
  const [provider, setProvider] = useState('crt_sh');

  // Discovery Configuration
  const [maxDomains, setMaxDomains] = useState(10);
  const [maxResults, setMaxResults] = useState(25);
  const [requestDelayMs, setRequestDelayMs] = useState(400);
  const [retryAttempts, setRetryAttempts] = useState(2);
  const [timeoutSeconds, setTimeoutSeconds] = useState(12);
  const [autoAnalyze, setAutoAnalyze] = useState(true);

  // Query Preview
  const [generatedQuery, setGeneratedQuery] = useState('');
  const [crtPattern, setCrtPattern] = useState('');
  const [providerLabel, setProviderLabel] = useState('');

  // Method B: Import state
  const [importSourceType, setImportSourceType] = useState<'manual' | 'txt' | 'csv' | 'bulk'>('bulk');
  const [rawImportText, setRawImportText] = useState(
    'https://wordpress.org\nhttps://techcrunch.com\nhttps://1slabs.my.id\nhttps://newsroom.spotify.com'
  );
  const [importSummary, setImportSummary] = useState<any | null>(null);

  // Active Task Progress Tracking
  const [activeTask, setActiveTask] = useState<DiscoveryTaskRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectiveTld = customTld.trim() ? customTld.trim() : selectedTld;

  // Live query preview update
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest('/api/discovery/query-preview', {
          method: 'POST',
          body: JSON.stringify({
            method: activeTab,
            keyword,
            operator,
            target_tld: effectiveTld,
            excluded_keywords: excludedKeywords,
            custom_query: activeTab === 'query_builder' ? customQuery : '',
            provider,
          }),
        });
        setGeneratedQuery(res.generated_query);
        setCrtPattern(res.crt_pattern);
        setProviderLabel(res.provider_label);
      } catch {
        // ignore preview errors
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [activeTab, keyword, operator, effectiveTld, excludedKeywords, customQuery, provider]);

  // Poll active task status while running
  useEffect(() => {
    if (!activeTask || (activeTask.status !== 'running' && activeTask.status !== 'pending')) {
      return;
    }
    const interval = setInterval(async () => {
      try {
        const res = await apiRequest<{ task: DiscoveryTaskRecord }>(
          `/api/discovery/tasks/${activeTask.id}`
        );
        setActiveTask(res.task);
      } catch {
        // ignore polling error
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [activeTask]);

  const handleStartDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ task: DiscoveryTaskRecord }>('/api/discovery/start', {
        method: 'POST',
        body: JSON.stringify({
          name: taskName || undefined,
          method: activeTab,
          keyword,
          operator,
          target_tld: effectiveTld,
          excluded_keywords: excludedKeywords,
          custom_query: activeTab === 'query_builder' ? customQuery : '',
          provider,
          max_domains: maxDomains,
          max_results: maxResults,
          request_delay_ms: requestDelayMs,
          retry_attempts: retryAttempts,
          timeout_seconds: timeoutSeconds,
          auto_analyze: autoAnalyze,
        }),
      });
      setActiveTask(res.task);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to start discovery process.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    setImportSourceType(isCsv ? 'csv' : 'txt');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      setRawImportText(content);
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ summary: any; task: DiscoveryTaskRecord }>(
        '/api/discovery/import',
        {
          method: 'POST',
          body: JSON.stringify({
            name: taskName || `Domain Import (${importSourceType.toUpperCase()})`,
            raw_text: rawImportText,
            source_type: importSourceType,
            auto_analyze: autoAnalyze,
            request_delay_ms: requestDelayMs,
            timeout_seconds: timeoutSeconds,
          }),
        }
      );
      setImportSummary(res.summary);
      setActiveTask(res.task);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to import domains.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = activeTask
    ? activeTask.domains_queued > 0
      ? Math.round((activeTask.domains_analyzed / activeTask.domains_queued) * 100)
      : activeTask.status === 'completed'
      ? 100
      : 15
    : 0;

  return (
    <div className="space-y-6">
      {/* Method Selector Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-card inline-flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('keyword')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'keyword'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Method A: Keyword Discovery</span>
        </button>

        <button
          onClick={() => setActiveTab('import')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'import'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Method B: Domain Import (TXT / CSV / Bulk)</span>
        </button>

        <button
          onClick={() => setActiveTab('query_builder')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'query_builder'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Method C: Visual Custom Query Builder</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Real-time Discovery / Analysis Progress Monitor */}
      {activeTask && (
        <div className="bg-white rounded-2xl border-2 border-brand-500/80 p-5 shadow-soft space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {activeTask.status === 'running' || activeTask.status === 'pending' ? (
                <RefreshCw className="w-5 h-5 text-brand-600 animate-spin" />
              ) : activeTask.status === 'completed' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              )}
              <div>
                <h3 className="text-sm font-bold text-slate-900">{activeTask.name}</h3>
                <p className="text-xs text-slate-500 font-mono">
                  Status: <strong className="uppercase">{activeTask.status}</strong> | Provider:{' '}
                  {activeTask.provider}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(`/explorer?task_id=${activeTask.id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition-colors"
            >
              <span>Inspect Discovered Domains</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeTask.error_message && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <strong>Provider Notice:</strong> {activeTask.error_message}
            </div>
          )}

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                activeTask.status === 'failed'
                  ? 'bg-rose-500'
                  : activeTask.status === 'completed'
                  ? 'bg-emerald-500'
                  : 'bg-brand-600'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, progressPercent))}%` }}
            />
          </div>

          {/* 5 Real-Time Progress Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Domains Discovered</div>
              <div className="text-lg font-bold font-mono text-slate-900 mt-0.5">
                {activeTask.total_discovered}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Domains Queued</div>
              <div className="text-lg font-bold font-mono text-slate-900 mt-0.5">
                {activeTask.domains_queued}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Domains Analyzed</div>
              <div className="text-lg font-bold font-mono text-brand-600 mt-0.5">
                {activeTask.domains_analyzed}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div className="text-[11px] text-emerald-700">WordPress Identified</div>
              <div className="text-lg font-bold font-mono text-emerald-700 mt-0.5">
                {activeTask.wordpress_count}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200">
              <div className="text-[11px] text-rose-700">Failed Requests</div>
              <div className="text-lg font-bold font-mono text-rose-700 mt-0.5">
                {activeTask.failed_count}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Two-Column Discovery Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Columns: Active Method Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
          {activeTab !== 'import' ? (
            <form onSubmit={handleStartDiscovery} className="space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <h3 className="text-base font-bold text-slate-900">
                  {activeTab === 'keyword'
                    ? 'Method A: Keyword & TLD Domain Discovery'
                    : 'Method C: Visual Search Query Builder'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Discover public websites through permitted search APIs and authorized public
                  domain registries without scraping search engine HTML pages.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Discovery Session Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    placeholder="e.g., Indonesian Universities WordPress Audit"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Authorized Search Provider
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-brand-600"
                  >
                    <option value="crt_sh">
                      Public Certificate Transparency &amp; OpenAlex Registry (Ready / No Key Needed)
                    </option>
                    <option value="google_cse">
                      Google Custom Search Official JSON API (Requires API Key)
                    </option>
                    <option value="bing_api">
                      Microsoft Bing Web Search API v7 (Requires API Key)
                    </option>
                    <option value="brave_api">
                      Brave Search Official Web API (Requires API Key)
                    </option>
                  </select>
                </div>
              </div>

              {/* Keyword Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Industry / Sector Keyword Presets
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {KEYWORD_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.label}
                      onClick={() => setKeyword(p.keyword)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        keyword === p.keyword
                          ? 'bg-brand-50 text-brand-700 border-brand-300 font-semibold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Enter target keyword (e.g., university, hospital, politeknik, agency)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              {/* Operator & TLD Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Search Operator / Footprint Pattern
                  </label>
                  <select
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white font-mono focus:outline-none focus:border-brand-600"
                  >
                    {OPERATOR_PRESETS.map((op) => (
                      <option key={op.label} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Custom TLD Override (Optional)
                  </label>
                  <input
                    type="text"
                    value={customTld}
                    onChange={(e) => setCustomTld(e.target.value)}
                    placeholder="e.g., .edu, .gov.id, .my.id"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              {/* Configurable TLD Pills */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target TLD Filter
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TLD_OPTIONS.map((tld) => (
                    <button
                      type="button"
                      key={tld || 'all'}
                      onClick={() => {
                        setSelectedTld(tld);
                        setCustomTld('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                        !customTld && selectedTld === tld
                          ? 'bg-brand-600 text-white border-brand-600 font-semibold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {tld || 'All TLDs'}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'query_builder' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Excluded Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={excludedKeywords}
                      onChange={(e) => setExcludedKeywords(e.target.value)}
                      placeholder="e.g., login, staging, test"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-brand-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Raw Custom Query Override
                    </label>
                    <input
                      type="text"
                      value={customQuery}
                      onChange={(e) => setCustomQuery(e.target.value)}
                      placeholder='e.g., inurl:wp-json intitle:"WordPress"'
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-brand-600"
                    />
                  </div>
                </div>
              )}

              {/* Generated Query Preview Box */}
              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="uppercase tracking-wider font-semibold">
                    Generated Search Query Preview
                  </span>
                  <span className="font-mono text-brand-300">{providerLabel}</span>
                </div>
                <div className="font-mono text-xs text-emerald-400 break-all bg-slate-950/70 p-3 rounded-lg border border-slate-800">
                  {generatedQuery || 'inurl:wp-content'}
                </div>
                {provider === 'crt_sh' && crtPattern && (
                  <div className="text-[11px] text-slate-400 font-mono">
                    CT / Registry Pattern: <span className="text-slate-200">{crtPattern}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  <span>{submitting ? 'Starting Discovery...' : 'Start Discovery'}</span>
                </button>
              </div>
            </form>
          ) : (
            /* Method B: Domain Import Form */
            <form onSubmit={handleImportSubmit} className="space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Method B: Domain List Import &amp; Normalization
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload TXT/CSV files or bulk paste raw URLs. WPScout automatically strips schemes
                  and paths, deduplicates entries, validates hostnames, and rejects invalid records.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Import Batch Name
                  </label>
                  <input
                    type="text"
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    placeholder="e.g., Agency Client Portfolio Import"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Upload TXT or CSV File
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                    <FileText className="w-4 h-4 text-brand-600" />
                    <span>Choose .TXT or .CSV File</span>
                    <input
                      type="file"
                      accept=".txt,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Manual Entry / Bulk Domain Paste (One domain or URL per line, or CSV rows)
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Mode: {importSourceType.toUpperCase()}
                  </span>
                </div>
                <textarea
                  rows={8}
                  required
                  value={rawImportText}
                  onChange={(e) => setRawImportText(e.target.value)}
                  placeholder="https://example.com/wp-login.php&#10;sub.university.ac.id&#10;company.co.id"
                  className="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-brand-600"
                />
              </div>

              {/* Import Summary Report Card */}
              {importSummary && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Domain Normalization &amp; Deduplication Summary</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[11px] text-slate-500 block">Total Input</span>
                      <span className="font-mono font-bold text-slate-900">
                        {importSummary.total_input}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[11px] text-slate-500 block">Valid Normalized</span>
                      <span className="font-mono font-bold text-brand-600">
                        {importSummary.valid_normalized_count}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[11px] text-slate-500 block">New Added</span>
                      <span className="font-mono font-bold text-emerald-600">
                        {importSummary.new_domains_added}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[11px] text-slate-500 block">Duplicates Skipped</span>
                      <span className="font-mono font-bold text-amber-600">
                        {importSummary.duplicates_in_batch + importSummary.already_in_database}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[11px] text-slate-500 block">Invalid Removed</span>
                      <span className="font-mono font-bold text-rose-600">
                        {importSummary.invalid_rejected_count}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Importing & Normalizing...'
                      : 'Import & Start Discovery Analysis'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right 4 Columns: Discovery Configuration Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Discovery Configuration</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Rate limiting, concurrency, and timeout controls
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Domains per Discovery Process
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={maxDomains}
                onChange={(e) => setMaxDomains(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Search Results to Fetch
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={maxResults}
                onChange={(e) => setMaxResults(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Request Delay (ms)
                </label>
                <input
                  type="number"
                  min={100}
                  max={10000}
                  step={100}
                  value={requestDelayMs}
                  onChange={(e) => setRequestDelayMs(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Retry Attempts
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  value={retryAttempts}
                  onChange={(e) => setRetryAttempts(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                HTTP Request Timeout (seconds)
              </label>
              <input
                type="number"
                min={3}
                max={60}
                value={timeoutSeconds}
                onChange={(e) => setTimeoutSeconds(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoAnalyze}
                onChange={(e) => setAutoAnalyze(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
              />
              <span className="text-xs font-medium text-slate-700">
                Automatically run WordPress &amp; technology detection on discovered domains
              </span>
            </label>
          </div>

          {/* Safety & Compliance Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Responsible Discovery Guardrails</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              All discovered hostnames pass through strict SSRF filtering, private IP blocking, and
              redirect validation before passive HTTP inspection. Commercial search engines require
              official API keys configured in{' '}
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="text-brand-600 font-semibold hover:underline"
              >
                Settings
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

