import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  LucideIcon,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { ToastMessage } from '../../types';

// 1. PageHeader — Every page must have: Page title, Short description, Primary action
interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  badge,
  actions,
}) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-[#E2E8F0]">
    <div>
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
          {title}
        </h1>
        {badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-[#64748B] max-w-2xl">{description}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

// 2. StatCard
interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
  icon: LucideIcon;
  accent?: 'blue' | 'green' | 'amber' | 'navy' | 'red';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subValue,
  trend,
  icon: Icon,
  accent = 'blue',
}) => {
  const accentStyles = {
    blue: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
    green: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    amber: 'bg-amber-50 text-[#D97706] border-amber-200',
    navy: 'bg-slate-100 text-[#0F172A] border-slate-200',
    red: 'bg-red-50 text-[#DC2626] border-red-200',
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle hover:shadow-card transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight text-[#0F172A]">{value}</p>
        </div>
        <div
          className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${accentStyles[accent]}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {(subValue || trend) && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {trend ? (
            <span
              className={`font-semibold ${
                trend.positive !== false ? 'text-[#16A34A]' : 'text-[#DC2626]'
              }`}
            >
              {trend.value}
            </span>
          ) : (
            <span />
          )}
          {subValue && <span className="text-[#64748B] truncate">{subValue}</span>}
        </div>
      )}
    </div>
  );
};

// 3. StatusBadge
interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const normalized = status.toLowerCase();

  let colorClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotClass = 'bg-slate-500';

  if (
    [
      'active',
      'connected',
      'completed',
      'approved',
      'opted-in',
      'synced',
      'high (tier 3)',
    ].includes(normalized)
  ) {
    colorClass = 'bg-emerald-50 text-[#16A34A] border-emerald-200';
    dotClass = 'bg-[#16A34A]';
  } else if (
    [
      'processing',
      'scheduled',
      'reconnecting',
      'pending',
      'pending review',
      'indexing',
      'medium (tier 2)',
    ].includes(normalized)
  ) {
    colorClass = 'bg-amber-50 text-[#D97706] border-amber-200';
    dotClass = 'bg-[#D97706] animate-pulse';
  } else if (
    [
      'suspended',
      'disconnected',
      'failed',
      'rejected',
      'unsubscribed',
      'needs cleanup',
    ].includes(normalized)
  ) {
    colorClass = 'bg-red-50 text-[#DC2626] border-red-200';
    dotClass = 'bg-[#DC2626]';
  } else if (['draft', 'client', 'provider', 'admin'].includes(normalized)) {
    colorClass = 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]';
    dotClass = 'bg-[#2563EB]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${colorClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {status}
    </span>
  );
};

// 4. ChartCard
interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightContent?: React.ReactNode;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  rightContent,
  children,
}) => (
  <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
      <div>
        <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {rightContent && <div className="flex items-center gap-2">{rightContent}</div>}
    </div>
    <div>{children}</div>
  </div>
);

// 5. Modal
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'lg',
  children,
  footer,
}) => {
  if (!isOpen) return null;

  const widthClasses = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs animate-fadeIn">
      <div
        className={`bg-white rounded-2xl border border-[#E2E8F0] shadow-elevated w-full ${widthClasses[maxWidth]} max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">{title}</h3>
            {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">{children}</div>
        {footer && (
          <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// 6. ConfirmationDialog
interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'warning';
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
}) => {
  if (!isOpen) return null;

  const btnColors = {
    danger: 'bg-[#DC2626] hover:bg-red-700 text-white',
    warning: 'bg-[#D97706] hover:bg-amber-700 text-white',
    primary: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="md"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-slate-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${btnColors[variant]}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            variant === 'danger'
              ? 'bg-red-50 text-[#DC2626]'
              : variant === 'warning'
              ? 'bg-amber-50 text-[#D97706]'
              : 'bg-[#EFF6FF] text-[#2563EB]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#64748B] leading-relaxed">{description}</p>
      </div>
    </Modal>
  );
};

// 7. EmptyState
interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Search,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="py-12 px-6 text-center bg-white rounded-xl border border-dashed border-[#CBD5E1]">
    <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-3">
      <Icon className="w-6 h-6" />
    </div>
    <h4 className="text-base font-semibold text-[#0F172A]">{title}</h4>
    <p className="text-xs text-[#64748B] max-w-md mx-auto mt-1">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

// 8. ToastContainer
interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning'
            ? AlertTriangle
            : t.type === 'error'
            ? XCircle
            : Info;
        const iconColor =
          t.type === 'success'
            ? 'text-[#16A34A]'
            : t.type === 'warning'
            ? 'text-[#D97706]'
            : t.type === 'error'
            ? 'text-[#DC2626]'
            : 'text-[#2563EB]';

        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-white rounded-xl border border-[#E2E8F0] shadow-elevated p-4 flex items-start gap-3 transition-all"
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0F172A]">{t.title}</p>
              {t.description && (
                <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="text-[#64748B] hover:text-[#0F172A] p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

