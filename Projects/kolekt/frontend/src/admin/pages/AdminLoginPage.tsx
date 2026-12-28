import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAdminAuth } from '../components/AdminContext';
import { btnPrimary, FormField, Spinner, TextInput } from '../components/AdminUI';

export function AdminLoginPage() {
  const { user, loading, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/admin';
  const isDemoMode = new URLSearchParams(location.search).get('demo') === '1';

  const [email, setEmail] = useState(isDemoMode ? 'demo@1slabs.my.id' : '');
  const [password, setPassword] = useState(isDemoMode ? 'demo1234' : '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <Spinner className="h-5 w-5" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-[#EAEAEA] bg-white p-7 shadow-xs">
        <div className="mb-6 flex items-center justify-between">
          <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-5 w-auto object-contain" />
          <span className="rounded border border-[#EAEAEA] bg-[#F8F8F8] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
            CMS Admin
          </span>
        </div>

        <h1 className="text-lg font-semibold tracking-tight text-[#171717]">Sign in to KOLEKT</h1>
        <p className="mt-1 text-xs text-[#737373]">
          Manage catalog items, layout sections, navigation, and website settings.
        </p>

        {isDemoMode && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            <strong>Demo Mode Ready:</strong> Kredensial demo (read-only) sudah terisi. Klik <strong>Sign In</strong> untuk menjelajahi KOLEKT CMS.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <FormField label="Email Address" required>
            <TextInput
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
            />
          </FormField>

          <FormField label="Password" required>
            <TextInput
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </FormField>

          <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-2.5`}>
            {submitting ? <Spinner className="h-3.5 w-3.5 text-white" /> : <Lock className="h-3.5 w-3.5" />}
            Sign In
          </button>
        </form>

        <p className="mt-6 border-t border-[#EAEAEA] pt-4 text-center text-[11px] text-[#A3A3A3]">
          Protected workspace · Powered by 1sLabs
        </p>
      </div>
    </div>
  );
}
