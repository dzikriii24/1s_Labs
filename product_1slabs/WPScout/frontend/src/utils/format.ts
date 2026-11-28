export function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Never';
  try {
    const dt = new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
    if (isNaN(dt.getTime())) return iso;
    return dt.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function formatRelativeTime(iso?: string | null): string {
  if (!iso) return 'Pending';
  try {
    const dt = new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
    if (isNaN(dt.getTime())) return iso;
    const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  } catch {
    return iso;
  }
}

