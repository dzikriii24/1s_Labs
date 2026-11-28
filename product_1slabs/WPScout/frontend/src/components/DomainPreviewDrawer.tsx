import React from 'react';
import {
  X,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  Lock,
  Unlock,
  Server,
  Layers,
  Shield,
  Puzzle,
  Palette,
  CheckCircle2,
} from 'lucide-react';
import { DomainSummary } from '../types';
import { WpStatusBadge, ConfidenceBadge, RiskBadge, HttpStatusBadge } from './Badges';
import { formatDateTime } from '../utils/format';

interface Props {
  domain: DomainSummary | null;
  onClose: () => void;
  onOpenFullAnalysis: (id: number) => void;
  onReanalyze: (id: number) => void;
  scanning?: boolean;
}

export const DomainPreviewDrawer: React.FC<Props> = ({
  domain,
  onClose,
  onOpenFullAnalysis,
  onReanalyze,
  scanning = false,
}) => {
  if (!domain) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 font-mono">{domain.domain}</h3>
              {domain.ownership_verified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate max-w-sm mt-0.5">
              {domain.title || 'No website title extracted'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status Summary */}
          <div className="flex flex-wrap items-center gap-2">
            <WpStatusBadge status={domain.wp_status} />
            <ConfidenceBadge
              confidence={domain.detection_confidence}
              score={domain.confidence_score}
            />
            <RiskBadge risk={domain.security_risk} findingsCount={domain.security_findings_count} />
          </div>

          {domain.description && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
              {domain.description}
            </div>
          )}

          {/* Core HTTP & Infrastructure Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                HTTP Status & Latency
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <HttpStatusBadge status={domain.http_status} />
                {domain.response_time_ms && (
                  <span className="text-xs font-mono text-slate-500">
                    {domain.response_time_ms} ms
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                HTTPS Transport
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
                {domain.https_available ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">
                      HTTPS Active {domain.https_enforced ? '(Enforced)' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-rose-600" />
                    <span className="text-rose-700">HTTP Only</span>
                  </>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Server className="w-3 h-3" /> Web Server
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800 font-mono">
                {domain.server_tech || 'Unknown'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Layers className="w-3 h-3" /> CMS & Runtime
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800">
                {domain.cms_name || domain.wp_status}
                {domain.wp_version ? ` v${domain.wp_version}` : ''}
                {domain.php_version ? ` (PHP ${domain.php_version})` : ''}
              </div>
            </div>
          </div>

          {/* WordPress Specifics */}
          {domain.wp_status === 'WordPress' && (
            <div className="rounded-xl border border-brand-200/80 bg-brand-50/40 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-800">
                WordPress Stack Footprint
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5 text-brand-600" /> Active Theme:
                  </span>
                  <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                    {domain.theme_name || 'Not publicly exposed'}
                    {domain.theme_version ? ` (v${domain.theme_version})` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Puzzle className="w-3.5 h-3.5 text-brand-600" /> Public Plugins:
                  </span>
                  <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                    {domain.plugins?.length || 0} detected
                  </span>
                </div>
              </div>

              {domain.plugins && domain.plugins.length > 0 && (
                <div className="pt-2 border-t border-brand-100 flex flex-wrap gap-1.5">
                  {domain.plugins.map((p) => (
                    <span
                      key={p.slug}
                      className="px-2 py-0.5 rounded-md bg-white border border-brand-200 text-[11px] font-mono text-slate-700"
                    >
                      {p.name}
                      {p.version ? ` v${p.version}` : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Detected Technologies Preview */}
          {domain.technologies_preview && domain.technologies_preview.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">Detected Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {domain.technologies_preview.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Metadata Footer Info */}
          <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
            <div className="flex justify-between">
              <span>Final Resolved URL:</span>
              {domain.final_url ? (
                <a
                  href={domain.final_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-brand-600 hover:underline inline-flex items-center gap-1"
                >
                  {domain.final_url.slice(0, 40)} <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="font-mono">—</span>
              )}
            </div>
            <div className="flex justify-between">
              <span>Last Scanned:</span>
              <span className="font-mono text-slate-700">
                {formatDateTime(domain.last_scanned_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Drawer Actions Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            onClick={() => onReanalyze(domain.id)}
            disabled={scanning}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? 'Scanning...' : 'Re-analyze'}</span>
          </button>

          <button
            onClick={() => onOpenFullAnalysis(domain.id)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 text-xs font-semibold text-white hover:bg-brand-700 transition-colors shadow-sm"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Open Complete Website Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

