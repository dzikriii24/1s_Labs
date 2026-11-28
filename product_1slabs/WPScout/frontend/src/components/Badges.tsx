import React from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Info,
} from 'lucide-react';

export const WpStatusBadge: React.FC<{ status: string; confidence?: string }> = ({
  status,
  confidence,
}) => {
  if (status === 'WordPress') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200/80">
        <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" />
        <span>WordPress</span>
        {confidence && confidence !== 'Unknown' && (
          <span className="text-[10px] font-medium text-brand-600/80 pl-1 border-l border-brand-200">
            {confidence.replace(' Confidence', '')}
          </span>
        )}
      </div>
    );
  }
  if (status === 'Non-WordPress') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
        <XCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <span>Non-WordPress</span>
      </div>
    );
  }
  if (status === 'Pending') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Pending</span>
      </div>
    );
  }
  if (status === 'Failed') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
        <span>Failed</span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
      <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <span>Unknown</span>
    </div>
  );
};

export const ConfidenceBadge: React.FC<{ confidence: string; score?: number }> = ({
  confidence,
  score,
}) => {
  const styles: Record<string, string> = {
    'High Confidence': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Medium Confidence': 'bg-brand-50 text-brand-700 border-brand-200',
    'Low Confidence': 'bg-amber-50 text-amber-700 border-amber-200',
    'Not Detected': 'bg-slate-100 text-slate-600 border-slate-200',
    Unknown: 'bg-slate-100 text-slate-500 border-slate-200',
  };
  const cls = styles[confidence] || styles['Unknown'];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${cls}`}>
      <span>{confidence}</span>
      {typeof score === 'number' && score > 0 && (
        <span className="font-mono text-[11px] opacity-80">({score}%)</span>
      )}
    </span>
  );
};

export const RiskBadge: React.FC<{ risk: string; findingsCount?: number }> = ({
  risk,
  findingsCount,
}) => {
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    Critical: {
      cls: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />,
    },
    High: {
      cls: 'bg-orange-50 text-orange-700 border-orange-200 font-semibold',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />,
    },
    Medium: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200 font-medium',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
    },
    Low: {
      cls: 'bg-blue-50 text-blue-700 border-blue-200 font-medium',
      icon: <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />,
    },
    Informational: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-medium',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
    },
    Unknown: {
      cls: 'bg-slate-100 text-slate-600 border-slate-200 font-medium',
      icon: <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
    },
  };
  const cfg = map[risk] || map['Unknown'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${cfg.cls}`}>
      {cfg.icon}
      <span>{risk}</span>
      {typeof findingsCount === 'number' && findingsCount > 0 && (
        <span className="px-1.5 py-0.2 rounded bg-white/80 text-[10px] font-mono">
          {findingsCount}
        </span>
      )}
    </span>
  );
};

export const HttpStatusBadge: React.FC<{ status?: number | null }> = ({ status }) => {
  if (!status) {
    return <span className="font-mono text-xs text-slate-400">—</span>;
  }
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (status >= 200 && status < 300) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (status >= 300 && status < 400) {
    cls = 'bg-blue-50 text-blue-700 border-blue-200';
  } else if (status >= 400) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs font-medium border ${cls}`}>
      {status}
    </span>
  );
};

export const AuthorizationStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    'Verified Ownership': {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
    },
    'Authorized by Client': {
      cls: 'bg-brand-50 text-brand-700 border-brand-200 font-semibold',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" />,
    },
    'Pending Verification': {
      cls: 'bg-amber-50 text-amber-700 border-amber-200 font-medium',
      icon: <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
    },
    'Authorization Expired': {
      cls: 'bg-orange-50 text-orange-700 border-orange-200 font-medium',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />,
    },
    'Not Authorized': {
      cls: 'bg-slate-100 text-slate-600 border-slate-200 font-medium',
      icon: <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
    },
  };
  const cfg = map[status] || map['Not Authorized'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${cfg.cls}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const ConnectionStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    Verified: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
    },
    Failed: {
      cls: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />,
    },
    Pending: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200 font-medium',
      icon: <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
    },
    'Not Connected': {
      cls: 'bg-slate-100 text-slate-500 border-slate-200 font-medium',
      icon: <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
    },
  };
  const cfg = map[status] || map['Not Connected'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${cfg.cls}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const GenericStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (
    [
      'active',
      'completed',
      'verified live',
      'verified',
      'published',
      'mitigated',
      'success',
      'ready',
      'indexable',
      'dofollow',
    ].includes(s)
  ) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
  } else if (['validated', 'running', 'verified draft/pending', 'scheduled', 'future'].includes(s)) {
    cls = 'bg-brand-50 text-brand-700 border-brand-200 font-semibold';
  } else if (['pending', 'pending approval', 'queued', 'draft', 'anchor mismatch', 'open', 'nofollow', 'sponsored', 'ugc'].includes(s)) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200 font-medium';
  } else if (['failed', 'error', 'denied', 'removed', 'missing link', 'http error', 'noindex', 'robots blocked'].includes(s)) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] border ${cls}`}>
      {status}
    </span>
  );
};

export const WorkflowStageBadge: React.FC<{ stage: string }> = ({ stage }) => {
  const colors: Record<string, string> = {
    Discovery: 'bg-slate-100 text-slate-700 border-slate-200',
    Assessment: 'bg-blue-50 text-blue-700 border-blue-200',
    Validation: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Authorization: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Campaign: 'bg-violet-50 text-violet-700 border-violet-200',
    Publishing: 'bg-brand-50 text-brand-700 border-brand-200',
    Monitoring: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-medium border ${colors[stage] || colors.Discovery}`}>
      {stage}
    </span>
  );
};

