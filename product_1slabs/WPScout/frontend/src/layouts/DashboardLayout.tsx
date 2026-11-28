import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Globe,
  FileSearch,
  Cpu,
  ShieldCheck,
  History,
  Download,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  KeyRound,
  Building2,
  Shield,
  Menu,
  X,
  CheckCircle2,
  Lock,
  UserCog,
  ClipboardList,
  ShieldAlert,
  FlaskConical,
  ScanSearch,
  Link2,
  Send,
  Activity,
  Radar,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../services/api';

interface NavGroup {
  title: string;
  items: {
    label: string;
    to: string;
    icon: React.FC<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Discovery & Intelligence',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Domain Discovery', to: '/discovery', icon: Compass },
      { label: 'Domain Explorer', to: '/explorer', icon: Globe },
      { label: 'Website Analysis', to: '/analysis', icon: FileSearch },
      { label: 'Technology Intelligence', to: '/technology', icon: Cpu },
    ],
  },
  {
    title: 'Security Assessment',
    items: [
      { label: 'Security Overview', to: '/security', icon: ShieldCheck },
      { label: 'Vulnerability Scanner', to: '/security/scanner', icon: ScanSearch },
      { label: 'Exploit Validation Lab', to: '/security/lab', icon: FlaskConical },
      { label: 'Assessment History', to: '/security/history', icon: History },
    ],
  },
  {
    title: 'Backlink Automation',
    items: [
      { label: 'WordPress Connections', to: '/backlinks/connections', icon: Link2 },
      { label: 'Backlink Campaigns', to: '/backlinks/campaigns', icon: Radar },
      { label: 'Auto-Publishing', to: '/backlinks/publishing', icon: Send },
      { label: 'Backlink Monitoring', to: '/backlinks/monitoring', icon: Activity },
    ],
  },
  {
    title: 'Access Management',
    items: [
      { label: 'Access Intelligence', to: '/access', icon: ShieldAlert },
      { label: 'Credential Vault', to: '/access/vault', icon: Lock },
      { label: 'Account Management', to: '/access/accounts', icon: UserCog },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Activity Logs', to: '/activity', icon: ClipboardList },
      { label: 'Search History', to: '/history', icon: History },
      { label: 'Export Center', to: '/export', icon: Download },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);

  // Profile & Password state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [workspace, setWorkspace] = useState(user?.workspace || '1sLabs Primary Workspace');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [modalMsg, setModalMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const openProfileModal = () => {
    setFullName(user?.full_name || '');
    setEmail(user?.email || '');
    setWorkspace(user?.workspace || '1sLabs Primary Workspace');
    setCurrentPassword('');
    setNewPassword('');
    setModalMsg(null);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setModalMsg(null);
    try {
      await apiRequest('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName, email, workspace }),
      });
      if (currentPassword && newPassword) {
        await apiRequest('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        });
        setCurrentPassword('');
        setNewPassword('');
      }
      await refreshUser();
      setModalMsg({ type: 'success', text: 'Profile and account settings updated.' });
    } catch (err: any) {
      setModalMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return 'Main Dashboard';
    if (path.startsWith('/discovery')) return 'Domain Discovery';
    if (path.startsWith('/explorer')) return 'Domain Explorer';
    if (path.startsWith('/analysis') || path.startsWith('/domains/'))
      return 'Website Analysis Detail';
    if (path.startsWith('/technology')) return 'Technology Intelligence';
    if (path === '/security') return 'Security Overview';
    if (path.startsWith('/security/scanner')) return 'Vulnerability Scanner';
    if (path.startsWith('/security/lab')) return 'Exploit Validation Lab';
    if (path.startsWith('/security/history')) return 'Assessment History';
    if (path.startsWith('/backlinks/connections')) return 'WordPress Connections';
    if (path.startsWith('/backlinks/campaigns')) return 'Backlink Campaigns';
    if (path.startsWith('/backlinks/publishing')) return 'Auto-Publishing Engine';
    if (path.startsWith('/backlinks/monitoring')) return 'Backlink Monitoring';
    if (path === '/access') return 'WordPress Access Intelligence';
    if (path.startsWith('/access/vault')) return 'Encrypted Credential Vault';
    if (path.startsWith('/access/accounts')) return 'Authorized Account Management';
    if (path.startsWith('/access/history')) return 'Access Audit History';
    if (path.startsWith('/activity')) return 'Unified Activity Logs';
    if (path.startsWith('/history')) return 'Search History';
    if (path.startsWith('/export')) return 'Export Center';
    if (path.startsWith('/settings')) return 'Platform Settings';
    return 'WPScout Workspace';
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="leading-tight truncate">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base tracking-tight text-slate-900">
                    WPScout
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-brand-50 text-brand-700 border border-brand-200">
                    by 1sLabs
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Discover. Analyze. Manage.
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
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
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Badge */}
        {!collapsed && (
          <div className="px-4 pt-3 pb-1">
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-brand-600 shrink-0" />
              <div className="truncate">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Active Workspace
                </div>
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {user?.workspace || '1sLabs Primary Workspace'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed ? (
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.title}
                </div>
              ) : (
                <div className="h-px bg-slate-200 mx-2 my-2" />
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isAnalysisActive =
                  item.to === '/analysis' &&
                  (location.pathname.startsWith('/analysis') ||
                    location.pathname.startsWith('/domains/'));

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/access' || item.to === '/security'}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => {
                      const active = isActive || isAnalysisActive;
                      return `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        collapsed ? 'justify-center' : ''
                      } ${
                        active
                          ? 'bg-brand-600 text-white font-semibold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`;
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/50 space-y-2">
          <div
            onClick={openProfileModal}
            className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-white border border-transparent hover:border-slate-200 cursor-pointer transition-all ${
              collapsed ? 'justify-center' : ''
            }`}
            title="Account Profile & Password Change"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0">
              {(user?.full_name || user?.username || '1S').slice(0, 2).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {user?.full_name || user?.username}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            title="Sign out"
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                {currentPageTitle()}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setGuidelinesOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium hover:bg-emerald-100/70 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Responsible Scanning Policy</span>
            </button>

            <button
              onClick={openProfileModal}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <User className="w-3.5 h-3.5 text-brand-600" />
              <span className="hidden md:inline">{user?.username}</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">WPScout by 1sLabs</span>
            <span>—</span>
            <span>Discover. Analyze. Manage.</span>
          </div>
          <div className="text-slate-400">
            Passive Public Technology Intelligence &amp; Non-Intrusive Security Posture Platform
          </div>
        </footer>
      </div>

      {/* User Profile & Password Change Modal */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  User Profile &amp; Security Credentials
                </h3>
              </div>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              {modalMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    modalMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {modalMsg.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Workspace Name
                </label>
                <input
                  type="text"
                  required
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <KeyRound className="w-3.5 h-3.5 text-brand-600" />
                  <span>Change Password (Optional)</span>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    New Password (min. 8 characters)
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Responsible Scanning & Usage Guidelines Modal */}
      {guidelinesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/60">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  WPScout Responsible Scanning &amp; Safety Guidelines
                </h3>
              </div>
              <button
                onClick={() => setGuidelinesOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-slate-600 leading-relaxed">
              <p className="font-medium text-slate-800">
                WPScout by 1sLabs is engineered strictly for passive public technology discovery and
                informational security posture review:
              </p>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Public HTTP/HTTPS Indicators Only:</strong> Analysis inspects standard public HTML documents, HTTP response headers, and public REST discovery metadata without attempting authentication bypass or brute-force probing.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>SSRF &amp; DNS Rebinding Defense:</strong> Every target hostname and HTTP redirect hop is resolved and verified against RFC1918 private networks, localhost, and cloud metadata IP ranges.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Authorized Discovery Only:</strong> Search discovery uses official authorized APIs (Google Custom Search JSON API, Bing Web Search API, Brave Search API) and public Certificate Transparency / OpenAlex registries.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Domain Ownership Verification:</strong> Active deep analysis supports ownership verification via DNS TXT records (<code>_wpscout.domain</code>) or <code>/.well-known/wpscout-verify.txt</code>.
                  </span>
                </li>
              </ul>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setGuidelinesOpen(false)}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  Acknowledge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

