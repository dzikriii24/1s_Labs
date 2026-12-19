import {
  createContext,
  useCallback,
  useContext,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, GripVertical, Loader2, X, XCircle } from 'lucide-react';

/* ---------------- Toast System ---------------- */
interface ToastItem {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

const ToastContext = createContext<{
  toast: (message: string, type?: 'success' | 'error' | 'info') => void;
}>({ toast: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] flex max-w-sm flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg ${
              t.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : t.type === 'info'
                  ? 'border-[#EAEAEA] bg-white text-[#171717]'
                  : 'border-[#171717] bg-[#171717] text-white'
            }`}
          >
            {t.type === 'error' ? (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-90" />
            )}
            <span className="flex-1 leading-relaxed">{t.message}</span>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((i) => i.id !== t.id))}
              aria-label="Dismiss"
              className="opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

/* ---------------- Common Primitives ---------------- */
export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <Loader2 className={`animate-spin text-[#737373] ${className}`} />;
}

export function AdminLoading({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2.5 text-xs text-[#737373]">
      <Spinner className="h-5 w-5" />
      <span>{label}</span>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-5 sm:flex-row sm:items-end">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">{title}</h1>
          {badge}
        </div>
        {description && <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#737373]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  actions,
  children,
  className = '',
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-[#EAEAEA] bg-white ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAEAEA] px-5 py-3.5">
          <div>
            {title && <h2 className="text-sm font-semibold text-[#171717]">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-[#737373]">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatusBadge({
  tone = 'neutral',
  children,
}: {
  tone?: 'dark' | 'green' | 'amber' | 'red' | 'neutral';
  children: ReactNode;
}) {
  const styles = {
    dark: 'bg-[#171717] text-white border-[#171717]',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    neutral: 'bg-[#F8F8F8] text-[#525252] border-[#EAEAEA]',
  }[tone];
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${styles}`}>
      {children}
    </span>
  );
}

export function FormField({
  label,
  hint,
  required,
  children,
  className = '',
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-xs font-medium text-[#171717]">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-[#737373]">{hint}</p>}
    </div>
  );
}

export function TextInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs text-[#171717] placeholder-[#A3A3A3] transition-colors focus:border-[#171717] focus:outline-none disabled:bg-[#F8F8F8] disabled:text-[#A3A3A3] ${className}`}
    />
  );
}

export function TextArea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs leading-relaxed text-[#171717] placeholder-[#A3A3A3] transition-colors focus:border-[#171717] focus:outline-none disabled:bg-[#F8F8F8] ${className}`}
    />
  );
}

export function SelectInput({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`h-9 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs text-[#171717] transition-colors focus:border-[#171717] focus:outline-none ${className}`}
    >
      {children}
    </select>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left disabled:opacity-50"
    >
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-xs font-medium text-[#171717]">{label}</span>}
          {description && <span className="mt-0.5 block text-[11px] leading-relaxed text-[#737373]">{description}</span>}
        </span>
      )}
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#171717]' : 'bg-[#D4D4D4]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
}

export function ColorField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#171717';
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[#171717]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-[#EAEAEA] bg-white p-0.5"
        />
        <TextInput
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || '#171717'}
          className="font-mono uppercase"
        />
      </div>
    </div>
  );
}

/* ---------------- Modals & Confirm Dialog ---------------- */
export function AdminModal({
  open,
  title,
  description,
  onClose,
  size = 'md',
  footer,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  const maxW = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }[size];
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />
      <div className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl ${maxW}`}>
        <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[#171717]">{title}</h3>
            {description && <p className="mt-0.5 text-xs text-[#737373]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-[#EAEAEA] bg-[#F8F8F8] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}) {
  return (
    <AdminModal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] hover:border-[#171717] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white disabled:opacity-50 ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#171717] hover:bg-[#333333]'
            }`}
          >
            {busy && <Spinner className="h-3.5 w-3.5 text-white" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-xs leading-relaxed text-[#525252]">{message}</p>
      {children && <div className="mt-4">{children}</div>}
    </AdminModal>
  );
}

/* ---------------- Reusable Buttons ---------------- */
export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#171717] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#333333] disabled:opacity-50';
export const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] disabled:opacity-50';
export const btnDanger =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50';

/* ---------------- HTML5 Drag-and-Drop Reorder Handle ---------------- */
export function ReorderControls({
  index,
  total,
  onMove,
}: {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <span className="cursor-grab p-1 text-[#A3A3A3] active:cursor-grabbing" title="Drag to reorder">
        <GripVertical className="h-3.5 w-3.5" />
      </span>
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label="Move up"
        className="rounded p-1 text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717] disabled:opacity-30"
      >
        <ArrowUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        disabled={index >= total - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label="Move down"
        className="rounded p-1 text-[#737373] hover:bg-[#F8F8F8] hover:text-[#171717] disabled:opacity-30"
      >
        <ArrowDown className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ---------------- Draft/Publish Toolbar ---------------- */
export function CmsSaveBar({
  hasDraft,
  dirty,
  saving,
  publishing,
  onSaveDraft,
  onPublish,
  onDiscard,
  onPreview,
}: {
  hasDraft: boolean;
  dirty: boolean;
  saving: boolean;
  publishing: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
  onDiscard?: () => void;
  onPreview?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasDraft && <StatusBadge tone="amber">Unpublished Draft</StatusBadge>}
      {onPreview && (
        <button type="button" onClick={onPreview} className={btnSecondary}>
          Preview
        </button>
      )}
      {hasDraft && onDiscard && (
        <button type="button" onClick={onDiscard} disabled={saving || publishing} className={btnSecondary}>
          Discard Draft
        </button>
      )}
      <button type="button" onClick={onSaveDraft} disabled={saving || publishing || (!dirty && hasDraft)} className={btnSecondary}>
        {saving ? <Spinner className="h-3.5 w-3.5" /> : null}
        Save Draft
      </button>
      <button type="button" onClick={onPublish} disabled={saving || publishing} className={btnPrimary}>
        {publishing ? <Spinner className="h-3.5 w-3.5 text-white" /> : null}
        Publish
      </button>
    </div>
  );
}
