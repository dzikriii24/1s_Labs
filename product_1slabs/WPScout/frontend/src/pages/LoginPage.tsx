import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Lock, User, ArrowRight, ShieldCheck, Globe, Cpu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('WPScout@1sLabs2026!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left Brand & Value Proposition Panel */}
      <div className="lg:w-1/2 bg-slate-900 text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight">WPScout</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-brand-500/20 text-brand-300 border border-brand-400/30">
                  by 1sLabs
                </span>
              </div>
              <p className="text-xs text-slate-400">Discover. Analyze. Understand.</p>
            </div>
          </div>
          <img
            src="/logo-1slabs.png"
            alt="1sLabs"
            className="h-8 w-auto object-contain bg-white/95 px-2.5 py-1 rounded-lg"
          />
        </div>

        <div className="my-12 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>WordPress Discovery &amp; Technology Intelligence Platform</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Discover public WordPress installations and analyze technology posture with precision.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Built for developers, security researchers, digital agencies, and IT operations teams
            to systematically organize publicly observable website technology stacks and passive
            security insights.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
              <Globe className="w-4 h-4 text-brand-400 mb-2" />
              <div className="text-xs font-semibold text-white">Authorized Discovery</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Keyword search, query builder, CT logs &amp; bulk CSV/TXT normalization.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
              <Cpu className="w-4 h-4 text-brand-400 mb-2" />
              <div className="text-xs font-semibold text-white">Multi-Indicator Engine</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Evidence-weighted WordPress, theme, plugin, and server stack detection.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
              <ShieldCheck className="w-4 h-4 text-brand-400 mb-2" />
              <div className="text-xs font-semibold text-white">Security Insights</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Non-intrusive header checks, TLS posture &amp; public CVE version matching.
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center justify-between pt-4 border-t border-slate-800">
          <span>1sLabs Technology &amp; Software Solutions</span>
          <span>v1.0.0 Production MVP</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 bg-slate-50/60">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-soft p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Sign in to WPScout</h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter your administrator credentials to access the 1sLabs intelligence workspace.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or admin@1slabs.my.id"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1">
            <div className="font-semibold text-slate-800">Local MVP Bootstrap Account:</div>
            <div className="font-mono text-slate-600">
              Username: <span className="font-semibold text-slate-900">admin</span> | Password:{' '}
              <span className="font-semibold text-slate-900">WPScout@1sLabs2026!</span>
            </div>
            <div className="text-slate-400">
              Configured via environment variables (<code>INITIAL_ADMIN_*</code>). Rotate via
              Profile after initial login.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

