import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  Lock,
  Unlock,
  Server,
  Layers,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Puzzle,
  Palette,
  CheckCircle2,
  XCircle,
  Code2,
  FileSearch,
  KeyRound,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { WebsiteAccessPosturePanel } from '../components/WebsiteAccessPosturePanel';
import { DomainDetail, DomainSummary } from '../types';
import {
  WpStatusBadge,
  ConfidenceBadge,
  RiskBadge,
  HttpStatusBadge,
} from '../components/Badges';
import { formatDateTime } from '../utils/format';

export const AnalysisDetailPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const [domainList, setDomainList] = useState<DomainSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(id ? Number(id) : null);
  const [detail, setDetail] = useState<DomainDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [scanning, setScanning] = useState<boolean>(false);
  const [evidenceOpen, setEvidenceOpen] = useState<boolean>(true);
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(false);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);

  const loadDomainList = async () => {
    try {
      const res = await apiRequest<{ domains: DomainSummary[] }>('/api/domains?page_size=50');
      setDomainList(res.domains);
      if (!selectedId && res.domains.length > 0) {
        setSelectedId(res.domains[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadDetail = async (targetId: number) => {
    setLoading(true);
    try {
      const res = await apiRequest<{ domain: DomainDetail }>(`/api/domains/${targetId}`);
      setDetail(res.domain);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDomainList();
  }, []);

  useEffect(() => {
    if (id) {
      setSelectedId(Number(id));
    }
  }, [id]);

  useEffect(() => {
    if (selectedId) {
      loadDetail(selectedId);
    }
  }, [selectedId]);

  const handleReanalyze = async () => {
    if (!detail) return;
    setScanning(true);
    try {
      const res = await apiRequest<{ domain: DomainDetail }>(`/api/domains/${detail.id}/scan`, {
        method: 'POST',
      });
      setDetail(res.domain);
    } catch (err: any) {
      alert(err.message || 'Re-analysis failed.');
    } finally {
      setScanning(false);
    }
  };

  const handleVerifyOwnership = async (mode: 'live_check' | 'authorized_acknowledgement') => {
    if (!detail) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await apiRequest<{
        verified: boolean;
        message: string;
        domain: DomainDetail;
      }>(`/api/domains/${detail.id}/verify-ownership`, {
        method: 'POST',
        body: JSON.stringify({
          mode,
          authorization_note: 'Authorized for active technology & security posture inspection',
        }),
      });
      setVerifyResult(res.message);
      setDetail(res.domain);
    } catch (err: any) {
      setVerifyResult(err.message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const groupedTechnologies = (detail?.technologies || []).reduce<Record<string, any[]>>(
    (acc, t) => {
      acc[t.category] = acc[t.category] || [];
      acc[t.category].push(t);
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      {/* Top Bar: Back Button & Quick Domain Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate('/explorer')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Domain Explorer</span>
        </button>

        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-brand-600" />
          <span className="text-xs font-semibold text-slate-600">Inspect Domain:</span>
          <select
            value={selectedId || ''}
            onChange={(e) => {
              const nextId = Number(e.target.value);
              setSelectedId(nextId);
              navigate(`/domains/${nextId}`);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-mono font-semibold text-slate-800 focus:outline-none focus:border-brand-600"
          >
            {domainList.map((d) => (
              <option key={d.id} value={d.id}>
                {d.domain} ({d.wp_status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !detail ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          Loading comprehensive website analysis...
        </div>
      ) : (
        <>
          {/* 1. HEADER */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold font-mono text-slate-900">{detail.domain}</h2>
                <WpStatusBadge status={detail.wp_status} />
                <ConfidenceBadge
                  confidence={detail.detection_confidence}
                  score={detail.confidence_score}
                />
                {detail.ownership_verified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ownership Verified ({detail.verification_method})</span>
                  </span>
                ) : (
                  <button
                    onClick={() => setVerifyModalOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Verify Ownership / Authorization</span>
                  </button>
                )}
              </div>

              <div className="text-sm font-medium text-slate-700">{detail.title}</div>
              {detail.description && (
                <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
                  {detail.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                {detail.final_url && (
                  <a
                    href={detail.final_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-brand-600 hover:underline"
                  >
                    <span>{detail.final_url}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <span>
                  Last Scanned:{' '}
                  <strong className="font-mono text-slate-700">
                    {formatDateTime(detail.last_scanned_at)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start lg:self-center">
              <button
                onClick={handleReanalyze}
                disabled={scanning}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
                <span>{scanning ? 'Analyzing Live HTTP...' : 'Re-analyze Website'}</span>
              </button>
            </div>
          </div>

          {/* 2. OVERVIEW CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                HTTP Response
              </div>
              <div className="mt-2 flex items-center gap-2">
                <HttpStatusBadge status={detail.http_status} />
                {detail.response_time_ms && (
                  <span className="text-xs font-mono text-slate-500">
                    {detail.response_time_ms}ms
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                HTTPS Status
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
                {detail.https_available ? (
                  <>
                    <Lock className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">
                      Enabled {detail.https_enforced ? '(Enforced)' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4 text-rose-600" />
                    <span className="text-rose-700">Disabled</span>
                  </>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                CMS Platform
              </div>
              <div className="mt-2 text-sm font-bold text-slate-900">
                {detail.cms_name || detail.wp_status}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Web Server
              </div>
              <div className="mt-2 text-sm font-bold font-mono text-slate-900">
                {detail.server_tech}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                WordPress Version
              </div>
              <div className="mt-2 text-sm font-bold font-mono text-brand-700">
                {detail.wp_version ? `v${detail.wp_version}` : 'Not Exposed'}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Detection Confidence
              </div>
              <div className="mt-2">
                <ConfidenceBadge
                  confidence={detail.detection_confidence}
                  score={detail.confidence_score}
                />
              </div>
            </div>
          </div>

          {/* 3. WORDPRESS INFORMATION & 4. TECHNOLOGY STACK */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* WordPress Information */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-5">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">WordPress Information</h3>
                  <p className="text-xs text-slate-500">
                    Core version, active theme, plugins &amp; detection evidence
                  </p>
                </div>
                <Layers className="w-4 h-4 text-brand-600" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">WordPress Version</div>
                  <div className="text-sm font-bold font-mono text-slate-900 mt-1">
                    {detail.wp_version ? `WordPress ${detail.wp_version}` : 'Not Publicly Exposed'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5 text-brand-600" /> Active Theme
                  </div>
                  <div className="text-sm font-bold font-mono text-slate-900 mt-1">
                    {detail.theme_name || 'None Identified'}
                    {detail.theme_version ? ` (v${detail.theme_version})` : ''}
                  </div>
                </div>
              </div>

              {/* Publicly Identifiable Plugins */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Puzzle className="w-3.5 h-3.5 text-brand-600" />
                  <span>Publicly Identifiable Plugins ({detail.plugins?.length || 0})</span>
                </div>
                {detail.plugins && detail.plugins.length > 0 ? (
                  <div className="space-y-2">
                    {detail.plugins.map((p) => (
                      <div
                        key={p.slug}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-[11px] font-mono text-slate-500">{p.evidence}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-xs font-semibold text-brand-700">
                          {p.version ? `v${p.version}` : 'Version Hidden'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    No plugin asset paths were publicly exposed in the homepage HTML document.
                  </div>
                )}
              </div>

              {/* Public Detection Evidence Summary */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">
                  Supporting Detection Evidence ({detail.evidence?.length || 0} indicators)
                </div>
                {detail.evidence && detail.evidence.length > 0 ? (
                  <div className="space-y-2">
                    {detail.evidence.map((ev, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-brand-200/70 bg-brand-50/30 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">{ev.indicator}</span>
                          <span className="px-2 py-0.5 rounded bg-brand-100 text-brand-800 font-mono text-[10px] font-bold">
                            +{ev.confidence_weight} pts
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">Source: {ev.source}</div>
                        <div className="text-[11px] font-mono text-slate-700 bg-white p-2 rounded border border-slate-200 break-all">
                          {ev.value}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    No WordPress indicators detected on this domain.
                  </div>
                )}
              </div>
            </div>

            {/* Categorized Technology Stack Cards */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-5">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Categorized Technology Stack</h3>
                  <p className="text-xs text-slate-500">
                    Confirmed vs inferred technologies established from public evidence
                  </p>
                </div>
                <Server className="w-4 h-4 text-brand-600" />
              </div>

              {Object.keys(groupedTechnologies).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(groupedTechnologies).map(([category, techs]) => (
                    <div key={category} className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {category}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {techs.map((t, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-slate-900">
                                  {t.name}
                                  {t.version && (
                                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 font-mono text-[10px]">
                                      v{t.version}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {t.confidence}
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                  t.is_confirmed
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                              >
                                {t.is_confirmed ? 'Confirmed' : 'Inferred'}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-600 bg-white px-2.5 py-1.5 rounded border border-slate-200 truncate" title={t.evidence}>
                              {t.evidence}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">
                  No technology signatures recorded yet. Click Re-analyze Website to inspect.
                </div>
              )}
            </div>
          </div>

          {/* 5. SECURITY OVERVIEW */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-5">
            <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Passive Security Posture &amp; Vulnerability Intelligence
                </h3>
                <p className="text-xs text-slate-500">
                  Informational risk assessment based on publicly exposed versions, CVE advisories,
                  and defensive HTTP response headers
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Overall Posture Risk:</span>
                <RiskBadge
                  risk={detail.security_risk}
                  findingsCount={detail.security_findings?.length || 0}
                />
              </div>
            </div>

            {/* Security Headers Checklist */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Defensive HTTP Security Headers Checklist
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(detail.security_headers || {}).map(([key, info]) => (
                  <div
                    key={key}
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                      info.present
                        ? 'bg-emerald-50/40 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {info.present ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{info.label}</div>
                      <div className="text-[11px] font-mono truncate opacity-80 mt-0.5">
                        {info.present ? info.value || 'Present' : 'Not Present'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Identified Findings & Public Vulnerability Matches */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Identified Security Findings &amp; Public CVE Advisories (
                {detail.security_findings?.length || 0})
              </h4>

              {detail.security_findings && detail.security_findings.length > 0 ? (
                <div className="space-y-3">
                  {detail.security_findings.map((f) => (
                    <div
                      key={f.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <RiskBadge risk={f.severity} />
                          <span className="text-xs font-bold text-slate-900">{f.title}</span>
                          {f.cve_id && (
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-mono text-xs font-bold">
                              {f.cve_id}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                          Component: <strong>{f.affected_component}</strong>
                          {f.detected_version ? ` (Detected: v${f.detected_version})` : ''}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{f.description}</p>
                      {f.evidence && (
                        <div className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-700 break-all">
                          Evidence: {f.evidence}
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs">
                        <div className="text-emerald-800 font-medium">
                          <strong>Recommended Remediation:</strong> {f.remediation}
                        </div>
                        {f.reference_url && (
                          <a
                            href={f.reference_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-600 font-semibold hover:underline shrink-0"
                          >
                            <span>Advisory Reference</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    No known public CVE vulnerabilities or critical transport exposures matched the
                    publicly observable stack of {detail.domain}.
                  </span>
                </div>
              )}
            </div>
          </div>

          <WebsiteAccessPosturePanel domainId={detail.id} domainName={detail.domain} />

          {/* 6. COLLAPSIBLE SCAN EVIDENCE */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
            <button
              onClick={() => setEvidenceOpen(!evidenceOpen)}
              className="w-full px-6 py-4 flex items-center justify-between bg-slate-50/80 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5 text-left">
                <Code2 className="w-4 h-4 text-brand-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Raw Scan Evidence &amp; HTTP Response Metadata
                  </h3>
                  <p className="text-xs text-slate-500">
                    Transparent audit trail of HTTP response headers, detection sources, and
                    timestamps
                  </p>
                </div>
              </div>
              {evidenceOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {evidenceOpen && (
              <div className="p-6 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    HTTP Response Headers ({Object.keys(detail.raw_headers || {}).length})
                  </h4>
                  <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1.5 max-h-72 overflow-y-auto">
                    {Object.entries(detail.raw_headers || {}).map(([k, v]) => (
                      <div key={k} className="break-all">
                        <span className="text-brand-300 font-semibold">{k}:</span>{' '}
                        <span className="text-slate-300">{v}</span>
                      </div>
                    ))}
                    {Object.keys(detail.raw_headers || {}).length === 0 && (
                      <div className="text-slate-400">No raw headers captured.</div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Scan Provenance &amp; Public Indicator Audit
                  </h4>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Detection Engine:</span>
                      <span className="font-mono font-semibold text-slate-800">
                        WPScout Multi-Indicator v1.0
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Final Target URL:</span>
                      <span className="font-mono text-slate-800">{detail.final_url || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Scan Timestamp (UTC):</span>
                      <span className="font-mono text-slate-800">
                        {formatDateTime(detail.last_scanned_at)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Confidence Score:</span>
                      <span className="font-mono font-bold text-brand-700">
                        {detail.confidence_score} / 100 ({detail.detection_confidence})
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
                      Every technology listed above was established strictly from public HTTP
                      response headers, HTML meta generator tags, DOM asset paths (
                      <code>/wp-content/</code>, <code>/wp-includes/</code>), or public{' '}
                      <code>/wp-json/</code> REST discovery metadata.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Domain Ownership & Authorization Verification Modal */}
      {verifyModalOpen && detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Domain Ownership &amp; Active Analysis Authorization
              </h3>
              <button
                onClick={() => setVerifyModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                Close
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-slate-600">
              <p>
                Verify ownership of <strong className="font-mono text-slate-900">{detail.domain}</strong>{' '}
                using either a DNS TXT record or a verification file:
              </p>
              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono space-y-2">
                <div className="text-[11px] text-slate-400">
                  Option 1: DNS TXT Record on <code>_wpscout.{detail.domain}</code>
                </div>
                <div className="text-emerald-400 select-all">
                  wpscout-verification={detail.verification_token}
                </div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Option 2: HTTP Verification File at{' '}
                  <code>https://{detail.domain}/.well-known/wpscout-verify.txt</code>
                </div>
              </div>

              {verifyResult && (
                <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-brand-800 font-medium">
                  {verifyResult}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => handleVerifyOwnership('authorized_acknowledgement')}
                  disabled={verifying}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Attest Operator Authorization
                </button>
                <button
                  onClick={() => handleVerifyOwnership('live_check')}
                  disabled={verifying}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                >
                  {verifying ? 'Checking DNS & HTTP...' : 'Verify Live DNS / HTTP File'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

