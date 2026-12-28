import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  ExternalLink,
  Eye,
  FolderTree,
  Globe,
  History,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Palette,
  PanelBottom,
  PanelLeftClose,
  PanelLeftOpen,
  Ruler,
  Search as SearchIcon,
  ShieldCheck,
  Sliders,
  Sparkles,
  ToggleRight,
  User,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { adminApi } from './api';
import { useAdminAuth } from './components/AdminContext';
import { PreviewDrawer } from './components/PreviewDrawer';
import { btnPrimary, useToast } from './components/AdminUI';

interface NavGroup {
  label: string;
  items: { to: string; label: string; icon: typeof LayoutDashboard; perm?: string; end?: boolean }[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Content Management',
    items: [
      { to: '/admin/pages', label: 'Visual Studio', icon: Wand2, perm: 'pages' },
    ],
  },
  {
    label: 'Catalog Management',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package, perm: 'products' },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree, perm: 'categories' },
      { to: '/admin/brands', label: 'Brands', icon: Award, perm: 'brands' },
      { to: '/admin/collections', label: 'Collections', icon: Layers, perm: 'collections' },
      { to: '/admin/attributes', label: 'Attributes & Groups', icon: Sparkles, perm: 'attributes' },
      { to: '/admin/variants', label: 'Product Variants', icon: ListChecks, perm: 'products' },
      { to: '/admin/size-charts', label: 'Size Charts', icon: Ruler, perm: 'size_charts' },
      { to: '/admin/masters', label: 'Master Data', icon: Sliders, perm: 'products' },
    ],
  },
  {
    label: 'Website Management',
    items: [
      { to: '/admin/appearance', label: 'Theme & Appearance', icon: Palette, perm: 'theme', end: true },
      { to: '/admin/appearance/product-cards', label: 'Product Cards', icon: LayoutGrid, perm: 'product_cards' },
      { to: '/admin/settings/identity', label: 'Website Identity', icon: Globe, perm: 'identity' },
      { to: '/admin/footer', label: 'Footer', icon: PanelBottom, perm: 'footer' },
      { to: '/admin/settings/contact', label: 'Contact & Social', icon: MessageSquare, perm: 'contact' },
      { to: '/admin/settings/seo', label: 'SEO Settings', icon: SearchIcon, perm: 'seo' },
      { to: '/admin/settings/catalog', label: 'Catalog Settings', icon: Sliders, perm: 'catalog_settings' },
      { to: '/admin/settings/features', label: 'Feature Toggles', icon: ToggleRight, perm: 'features' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/revisions', label: 'Publish & Revisions', icon: History, perm: 'publish' },
      { to: '/admin/users', label: 'Admin Accounts', icon: Users, perm: 'users' },
      { to: '/admin/profile', label: 'My Profile', icon: User },
      { to: '/admin/settings/security', label: 'Security & Roles', icon: ShieldCheck, perm: 'users' },
      { to: '/admin/activity', label: 'Activity Logs', icon: Activity, perm: 'activity' },
    ],
  },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout, can, pendingDraftCount, refreshDraftCount } = useAdminAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kolekt_admin_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishingAll, setPublishingAll] = useState(false);

  const toggleDesktopSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kolekt_admin_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isStudio = ['/admin/pages', '/admin/homepage', '/admin/navigation', '/admin/banners', '/admin/media'].some(
    (p) => location.pathname === p || location.pathname.startsWith(`${p}/`)
  );

  const crumbs = location.pathname
    .replace(/^\/admin\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((s) => s.replace(/-/g, ' '));

  const handlePublishAll = async () => {
    setPublishingAll(true);
    try {
      const res = await adminApi.publishAll();
      toast(
        res.published_keys.length > 0
          ? `Published ${res.published_keys.length} draft module(s) live.`
          : 'No pending drafts to publish.'
      );
      await refreshDraftCount();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Publish failed.', 'error');
    } finally {
      setPublishingAll(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const renderNav = () => (
    <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
      <div className="space-y-4">
        {SIDEBAR_GROUPS.map((group) => {
          const visibleItems = group.items.filter((i) => !i.perm || can(i.perm));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label}>
              <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A3A3A3]">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[#171717] text-white'
                              : 'text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717]'
                          }`
                        }
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#171717]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden bg-white transition-all duration-200 lg:flex ${
          sidebarCollapsed ? 'w-0 border-r-0 opacity-0' : 'w-60 border-r border-[#EAEAEA] opacity-100'
        }`}
      >
        <div className="flex h-14 w-60 shrink-0 items-center justify-between border-b border-[#EAEAEA] px-4">
          <Link to="/admin" className="flex items-center gap-2">
            <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-[18px] w-auto object-contain" />
            <span className="rounded border border-[#EAEAEA] bg-[#F8F8F8] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#737373]">
              CMS
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleDesktopSidebar}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-[#737373] transition-colors hover:bg-[#F3F3F3] hover:text-[#171717]"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {renderNav()}

        <div className="border-t border-[#EAEAEA] p-3">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F8F8] px-2.5 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#171717]">{user?.name}</p>
              <p className="truncate text-[10px] capitalize text-[#737373]">
                {user?.role.replace(/_/g, ' ')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-white hover:text-[#171717]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="fixed inset-0 bg-black/25" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-[#EAEAEA] px-4">
              <div className="flex items-center gap-2">
                <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-[18px] w-auto object-contain" />
                <span className="rounded border border-[#EAEAEA] bg-[#F8F8F8] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#737373]">
                  CMS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F8F8F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-[#EAEAEA] p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex min-w-0 flex-1 flex-col ${isStudio ? 'h-screen overflow-hidden' : ''}`}>
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#EAEAEA] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleDesktopSidebar}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#525252] transition-colors hover:border-[#171717] hover:text-[#171717] lg:flex"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>

            {sidebarCollapsed && (
              <Link to="/admin" className="hidden items-center gap-1.5 pr-1 lg:flex">
                <img src="/images/logo-kolekt.png" alt="KOLEKT" className="h-4 w-auto object-contain" />
              </Link>
            )}

            <div className="flex min-w-0 items-center gap-1.5 text-xs text-[#737373]">
              <Link to="/admin" className="hover:text-[#171717]">
                Admin
              </Link>
              {crumbs.map((c, idx) => (
                <span key={idx} className="flex items-center gap-1.5 truncate">
                  <span>/</span>
                  <span className={idx === crumbs.length - 1 ? 'font-medium capitalize text-[#171717]' : 'capitalize'}>
                    {c}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {pendingDraftCount > 0 && can('publish') && (
              <button
                type="button"
                onClick={handlePublishAll}
                disabled={publishingAll}
                className={btnPrimary}
              >
                {publishingAll ? 'Publishing...' : `Publish Drafts (${pendingDraftCount})`}
              </button>
            )}

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] sm:inline-flex"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
            >
              <span className="hidden sm:inline">View Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main
          className={
            isStudio
              ? 'flex min-h-0 w-full flex-1 flex-col overflow-hidden'
              : 'mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6 lg:p-8'
          }
        >
          {(user?.is_demo || user?.email === 'demo@1slabs.my.id') && (
            <div className={isStudio ? 'border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900' : 'mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900'}>
              <strong>Mode Demo (Read-Only):</strong> Anda dapat menjelajahi dashboard, manajemen katalog, dan Visual Studio. Perubahan permanen ke database produksi dinonaktifkan untuk akun demo.
            </div>
          )}
          {children}
        </main>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </div>
  );
}
