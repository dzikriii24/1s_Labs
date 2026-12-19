import { useState } from 'react';
import { ExternalLink, Monitor, RefreshCw, Smartphone, Tablet, X } from 'lucide-react';

export function PreviewDrawer({
  open,
  onClose,
  path = '/',
}: {
  open: boolean;
  onClose: () => void;
  path?: string;
}) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [nonce, setNonce] = useState(0);

  if (!open) return null;

  const sep = path.includes('?') ? '&' : '?';
  const previewUrl = `${path}${sep}preview=1&_t=${nonce}`;
  const width = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="fixed inset-0 z-[75] flex flex-col bg-[#F5F5F5]">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#EAEAEA] bg-white px-4">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
            Draft Preview
          </span>
          <span className="hidden text-xs text-[#737373] sm:inline">{path}</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-1">
          {[
            { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
            { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
            { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewport(v.id)}
                title={v.label}
                className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ${
                  viewport === v.id ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373] hover:text-[#171717]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{v.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNonce((n) => n + 1)}
            title="Reload preview"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#525252] hover:border-[#171717] hover:text-[#171717]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-8 items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 text-xs font-medium text-[#171717] hover:border-[#171717] sm:inline-flex"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Tab
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#171717] text-white hover:bg-[#333333]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto p-4">
        <div
          className="h-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-sm transition-all duration-200"
          style={{ width, maxWidth: '100%' }}
        >
          <iframe
            key={previewUrl}
            src={previewUrl}
            title="KOLEKT Draft Preview"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
