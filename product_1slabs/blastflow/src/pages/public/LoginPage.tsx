import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  Shield,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { DEMO_ACCOUNTS } from '../../data/mockData';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { DemoAccount } from '../../types';

export const LoginPage: React.FC = () => {
  const { loginWithCredentials, switchRole } = useBlastFlow();
  const navigate = useNavigate();

  const [email, setEmail] = useState('client@blastflow.demo');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState<string | null>(null);

  const navigateToRoleHome = (role: DemoAccount['role']) => {
    if (role === 'admin') navigate('/admin/overview');
    else if (role === 'provider') navigate('/provider/overview');
    else navigate('/client/overview');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginWithCredentials(email, password);
    if (!res.ok || !res.role) {
      setError(res.message || 'Invalid credentials');
      return;
    }
    navigateToRoleHome(res.role);
  };

  const handleQuickDemoSelect = (acc: DemoAccount) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
    switchRole(acc.role);
    navigateToRoleHome(acc.role);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between">
      {/* Top Bar */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-[#E2E8F0] bg-white">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Landing Page
        </Link>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
            Prototype Demo Access
          </span>
          <span className="text-xs text-[#64748B] hidden sm:inline">
            {BRAND_CONFIG.attribution}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl w-full mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Sign-In Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 shadow-card">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A]">
                Sign in to {BRAND_CONFIG.productName}
              </h1>
              <p className="text-xs text-[#64748B]">
                Enter a demo account below or click a role card on the right.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Demo Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@blastflow.demo"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Demo Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="demo123"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
              <p className="text-[11px] text-[#64748B] mt-1">
                Standard prototype password for all roles: <code className="font-mono font-bold text-[#0F172A]">demo123</code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>Sign In & Open Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <span>Role determined automatically by email</span>
            <span className="font-mono text-[11px] text-[#2563EB]">v2.4.0-demo</span>
          </div>
        </div>

        {/* Right Instant Role Selection Cards */}
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Reviewer Shortcuts
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            One-Click Demo Role Switcher
          </h2>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Click any of the three role cards below to auto-fill credentials and jump straight into that dashboard. You can also switch roles anytime from the top header inside the app.
          </p>

          <div className="space-y-3 pt-1">
            {DEMO_ACCOUNTS.map((acc) => {
              const RoleIcon =
                acc.role === 'admin'
                  ? Shield
                  : acc.role === 'provider'
                  ? Smartphone
                  : Building2;

              return (
                <div
                  key={acc.email}
                  className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#2563EB] p-4 shadow-subtle transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                      <RoleIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A] capitalize">
                          {acc.role === 'provider'
                            ? 'WhatsApp Provider Dashboard'
                            : `${acc.role} Dashboard`}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-[#0F172A]">
                          {acc.company}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#64748B]">
                        <span>{acc.email}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <KeyRound className="w-3 h-3" />
                          {acc.password}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoSelect(acc)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EFF6FF] text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors shrink-0 inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Launch
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 px-6 text-center text-xs text-[#64748B] border-t border-[#E2E8F0] bg-white">
        {BRAND_CONFIG.productName} Interactive SaaS Prototype •{' '}
        <a
          href={BRAND_CONFIG.developerUrl}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[#2563EB] hover:underline"
        >
          {BRAND_CONFIG.attribution}
        </a>
      </footer>
    </div>
  );
};

