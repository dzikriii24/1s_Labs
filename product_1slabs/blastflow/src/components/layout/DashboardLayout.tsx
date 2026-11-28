import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Database,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  Send,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { BRAND_CONFIG } from '../../config/brand';
import { DemoRole } from '../../types';
import { ToastContainer } from '../ui/ReusableComponents';

interface NavItem {
  label: string;
  path: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', path: '/admin/overview', icon: LayoutDashboard },
  { label: 'User Management', path: '/admin/users', icon: Users },
  { label: 'WhatsApp Accounts', path: '/admin/whatsapp-accounts', icon: Smartphone },
  { label: 'Database Management', path: '/admin/databases', icon: Database },
  { label: 'Campaign Management', path: '/admin/campaigns', icon: Send },
  { label: 'Financial Management', path: '/admin/financials', icon: Wallet },
  { label: 'System Settings', path: '/admin/settings', icon: Settings },
];

const PROVIDER_NAV: NavItem[] = [
  { label: 'Overview', path: '/provider/overview', icon: LayoutDashboard },
  { label: 'WhatsApp Connections', path: '/provider/connections', icon: Smartphone },
  { label: 'Earnings', path: '/provider/earnings', icon: Activity },
  { label: 'Withdrawal', path: '/provider/withdrawals', icon: Wallet },
  { label: 'Account Settings', path: '/provider/settings', icon: Settings },
];

const CLIENT_NAV: NavItem[] = [
  { label: 'Overview', path: '/client/overview', icon: LayoutDashboard },
  { label: 'WhatsApp Accounts', path: '/client/whatsapp-accounts', icon: Smartphone },
  { label: 'Contact Database', path: '/client/contacts', icon: Users },
  { label: 'Campaign Management', path: '/client/campaigns', icon: Send },
  { label: 'Create Campaign', path: '/client/campaigns/new', icon: PlusCircle, badge: 'Wizard' },
  { label: 'Message Templates', path: '/client/templates', icon: FileText },
  { label: 'Credit Management', path: '/client/credits', icon: CreditCard },
  { label: 'Top-Up Credits', path: '/client/topup', icon: Wallet },
  { label: 'Analytics', path: '/client/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/client/settings', icon: Settings },
];

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentRole,
    currentAccount,
    switchRole,
    clientCredits,
    providerAvailableBalanceIDR,
    withdrawals,
    dbSyncStatus,
    resetDemoData,
    toasts,
    dismissToast,
  } = useBlastFlow();

  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems =
    currentRole === 'admin'
      ? ADMIN_NAV
      : currentRole === 'provider'
      ? PROVIDER_NAV
      : CLIENT_NAV;

  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'Pending').length;

  const handleRoleSwitch = (newRole: DemoRole) => {
    switchRole(newRole);
    setRoleDropdownOpen(false);
    setMobileOpen(false);
    if (newRole === 'admin') navigate('/admin/overview');
    if (newRole === 'provider') navigate('/provider/overview');
    if (newRole === 'client') navigate('/client/overview');
  };

  const roleLabels: Record<DemoRole, { title: string; badge: string; color: string }> = {
    client: {
      title: 'Client SaaS Workspace',
      badge: 'Client Role',
      color: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
    },
    admin: {
      title: 'Platform Super Admin',
      badge: 'Admin Role',
      color: 'bg-slate-900 text-white border-slate-700',
    },
    provider: {
      title: 'WhatsApp Node Provider',
      badge: 'Provider Role',
      color: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    },
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Interactive Prototype Demo Banner */}
      <div className="bg-[#0F172A] text-white px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 z-30 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#2563EB] text-white">
            <Sparkles className="w-3 h-3" />
            Prototype Demo
          </span>
          <span className="text-slate-300 hidden sm:inline">
            {BRAND_CONFIG.productName} WhatsApp Campaign SaaS — All messaging, QR pairing & billing flows are simulated.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                dbSyncStatus === 'synced'
                  ? 'bg-emerald-400'
                  : dbSyncStatus === 'syncing'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-blue-400'
              }`}
            />
            {dbSyncStatus === 'synced'
              ? 'MySQL + LocalStorage Synced'
              : 'LocalStorage Persistence Active'}
          </span>
          <button
            onClick={resetDemoData}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white underline underline-offset-2"
            title="Restore initial mock data"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Demo Data
          </button>
          <span className="text-slate-600">|</span>
          <a
            href={BRAND_CONFIG.developerUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-semibold text-blue-400 hover:text-blue-300"
          >
            {BRAND_CONFIG.attribution}
          </a>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Mobile Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#0F172A]/50 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 bg-white border-r border-[#E2E8F0] flex flex-col transition-all duration-200 ${
            collapsed ? 'w-20' : 'w-64'
          } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        >
          {/* Brand Logo */}
          <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-sm shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              {!collapsed && (
                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-base tracking-tight text-[#0F172A]">
                      {BRAND_CONFIG.productName}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-[#64748B]">
                      SaaS
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-[#64748B] truncate">
                    by {BRAND_CONFIG.developerName}
                  </p>
                </div>
              )}
            </Link>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#64748B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Workspace / Role Indicator */}
          {!collapsed && (
            <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Active Workspace
              </p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5 truncate">
                {roleLabels[currentRole].title}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">{currentAccount.company}</p>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path !== '/client/campaigns' &&
                  location.pathname.startsWith(item.path) &&
                  item.path.length > 15);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!collapsed && item.badge && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EFF6FF] text-[#2563EB]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {!collapsed &&
                    item.path === '/admin/financials' &&
                    pendingWithdrawalsCount > 0 && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                          isActive
                            ? 'bg-white text-[#2563EB]'
                            : 'bg-amber-100 text-[#D97706]'
                        }`}
                      >
                        {pendingWithdrawalsCount}
                      </span>
                    )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Quick Links */}
          <div className="p-3 border-t border-[#E2E8F0] space-y-1.5">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
            >
              <Globe className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Public Landing Page</span>}
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Switch Demo Account</span>}
            </Link>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Header */}
          <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Quick Metric Pill based on active role */}
              {currentRole === 'client' && (
                <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <CreditCard className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-xs text-[#64748B]">Available Credits:</span>
                  <span className="text-xs font-bold text-[#0F172A]">
                    {clientCredits.toLocaleString()}
                  </span>
                  <Link
                    to="/client/topup"
                    className="ml-1 text-[11px] font-semibold text-[#2563EB] hover:underline"
                  >
                    + Top-Up
                  </Link>
                </div>
              )}

              {currentRole === 'provider' && (
                <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <Wallet className="w-4 h-4 text-[#16A34A]" />
                  <span className="text-xs text-[#64748B]">Payout Balance:</span>
                  <span className="text-xs font-bold text-[#0F172A]">
                    Rp {providerAvailableBalanceIDR.toLocaleString('id-ID')}
                  </span>
                  <Link
                    to="/provider/withdrawals"
                    className="ml-1 text-[11px] font-semibold text-[#16A34A] hover:underline"
                  >
                    Withdraw
                  </Link>
                </div>
              )}

              {currentRole === 'admin' && (
                <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <Shield className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    System Cluster Health: 99.94%
                  </span>
                </div>
              )}
            </div>

            {/* Right Controls: Switch Demo Role Dropdown, Notifications, Profile */}
            <div className="flex items-center gap-3">
              {/* Switch Demo Role Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 transition-colors"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Switch Demo Role:</span>
                  <span className="font-bold capitalize">{currentRole}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {roleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-[#E2E8F0] shadow-elevated p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-[#0F172A]">
                        Instant Role Switcher
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Preview all 3 SaaS dashboards without re-entering credentials.
                      </p>
                    </div>
                    <div className="py-1 space-y-1">
                      <button
                        onClick={() => handleRoleSwitch('client')}
                        className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs ${
                          currentRole === 'client'
                            ? 'bg-[#EFF6FF] text-[#2563EB] font-bold'
                            : 'text-[#0F172A] hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Client Dashboard</div>
                          <div className="text-[11px] text-[#64748B]">
                            client@blastflow.demo • Campaigns & CRM
                          </div>
                        </div>
                        {currentRole === 'client' && (
                          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                        )}
                      </button>

                      <button
                        onClick={() => handleRoleSwitch('provider')}
                        className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs ${
                          currentRole === 'provider'
                            ? 'bg-emerald-50 text-[#16A34A] font-bold'
                            : 'text-[#0F172A] hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">WhatsApp Provider Dashboard</div>
                          <div className="text-[11px] text-[#64748B]">
                            provider@blastflow.demo • Nodes & Payouts
                          </div>
                        </div>
                        {currentRole === 'provider' && (
                          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                        )}
                      </button>

                      <button
                        onClick={() => handleRoleSwitch('admin')}
                        className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs ${
                          currentRole === 'admin'
                            ? 'bg-slate-100 text-[#0F172A] font-bold'
                            : 'text-[#0F172A] hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Admin Dashboard</div>
                          <div className="text-[11px] text-[#64748B]">
                            admin@blastflow.demo • Platform Operations
                          </div>
                        </div>
                        {currentRole === 'admin' && (
                          <span className="w-2 h-2 rounded-full bg-[#0F172A]" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E2E8F0] shadow-elevated p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-[#0F172A]">
                        Platform Notifications
                      </span>
                      <span className="text-[11px] text-[#2563EB] font-medium">
                        Live Feed
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC]">
                        <p className="font-semibold text-[#0F172A]">
                          Campaign CMP-901 Completed
                        </p>
                        <p className="text-[#64748B] text-[11px] mt-0.5">
                          4,764 of 4,820 messages delivered (98.8% success rate).
                        </p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC]">
                        <p className="font-semibold text-[#0F172A]">
                          WhatsApp Cloud API Node Healthy
                        </p>
                        <p className="text-[#64748B] text-[11px] mt-0.5">
                          Nusantara Retail Official (+62 811-••••-4401) operating at Tier 3.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Profile Pill */}
              <div className="flex items-center gap-2.5 pl-2 border-l border-[#E2E8F0]">
                <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">
                  {currentAccount.avatarInitials}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-[#0F172A] leading-none">
                    {currentAccount.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {currentAccount.email}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Main Scrollable Viewport */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">{children}</div>
          </main>

          {/* Application Footer */}
          <footer className="bg-white border-t border-[#E2E8F0] px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#0F172A]">
                {BRAND_CONFIG.productName}
              </span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-[#0F172A] font-medium text-[11px]">
                Prototype Demo
              </span>
              <span className="hidden md:inline">
                • Simulated SaaS Environment for Client Evaluation
              </span>
            </div>
            <div>
              <a
                href={BRAND_CONFIG.developerUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                {BRAND_CONFIG.attribution}
              </a>
            </div>
          </footer>
        </div>
      </div>

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

