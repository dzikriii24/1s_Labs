import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, Plus, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import { adminApi } from '../api';
import { useAdminAuth } from '../components/AdminContext';
import type { AdminRole, AdminUser } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  FormField,
  SelectInput,
  StatusBadge,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';

const ROLE_INFO: Record<AdminRole, { label: string; description: string }> = {
  super_admin: {
    label: 'Super Admin',
    description: 'Full unrestricted access including Super Admin management and security policies.',
  },
  administrator: {
    label: 'Administrator',
    description: 'Manage catalog, visual CMS, settings, publishing, and staff accounts.',
  },
  content_editor: {
    label: 'Content Editor',
    description: 'Edit pages, homepage sections, banners, navigation, footer, media, and SEO.',
  },
  catalog_manager: {
    label: 'Catalog Manager',
    description: 'Manage products, categories, brands, collections, attributes, variants, and media.',
  },
};

function generateStrongPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + nums + symbols;
  const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
  const chars = [pick(upper), pick(lower), pick(nums), pick(symbols)];
  for (let i = 0; i < 8; i++) chars.push(pick(all));
  return chars.sort(() => Math.random() - 0.5).join('');
}

export function UsersAdminPage() {
  const { user: currentUser } = useAdminAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const [modalUser, setModalUser] = useState<{
    id?: number;
    name: string;
    email: string;
    role: AdminRole;
    is_active: boolean;
    password: string;
  } | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [copiedCred, setCopiedCred] = useState(false);
  const [saving, setSaving] = useState(false);

  const [delTarget, setDelTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isCurrentSuperAdmin = currentUser?.role === 'super_admin';

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getUsers()
      .then((res) => setUsers(res.users))
      .catch((err) => toast(err.message || 'Failed to load admin accounts.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const roleCounts = useMemo(() => {
    const map: Record<string, number> = {
      all: users.length,
      super_admin: 0,
      administrator: 0,
      content_editor: 0,
      catalog_manager: 0,
    };
    for (const u of users) {
      map[u.role] = (map[u.role] || 0) + 1;
    }
    return map;
  }, [users]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${u.name} ${u.email} ${u.role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, roleFilter, search]);

  const openCreateModal = () => {
    setShowPw(true);
    setCopiedCred(false);
    setModalUser({
      name: '',
      email: '',
      role: 'catalog_manager',
      is_active: true,
      password: '',
    });
  };

  const openEditModal = (u: AdminUser) => {
    setShowPw(false);
    setCopiedCred(false);
    setModalUser({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      is_active: u.is_active,
      password: '',
    });
  };

  const handleSave = async () => {
    if (!modalUser) return;
    if (!modalUser.name.trim()) return toast('Full name is required.', 'error');
    if (!modalUser.email.trim()) return toast('Email address is required.', 'error');
    if (!modalUser.id && modalUser.password.length < 8) {
      return toast('Password must be at least 8 characters.', 'error');
    }
    if (modalUser.id && modalUser.password && modalUser.password.length < 8) {
      return toast('New password must be at least 8 characters.', 'error');
    }

    setSaving(true);
    try {
      if (modalUser.id) {
        await adminApi.updateUser(modalUser.id, {
          name: modalUser.name.trim(),
          email: modalUser.email.trim(),
          role: modalUser.role,
          is_active: modalUser.is_active,
          password: modalUser.password || undefined,
        });
        toast(`Account "${modalUser.email.trim()}" updated.`);
      } else {
        await adminApi.createUser({
          name: modalUser.name.trim(),
          email: modalUser.email.trim(),
          role: modalUser.role,
          password: modalUser.password,
          is_active: modalUser.is_active,
        });
        toast(`Account "${modalUser.email.trim()}" created.`);
      }
      setModalUser(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleActive = async (u: AdminUser) => {
    try {
      await adminApi.updateUser(u.id, {
        name: u.name,
        email: u.email,
        role: u.role,
        is_active: !u.is_active,
      });
      toast(`${u.name} ${!u.is_active ? 'activated' : 'deactivated'}.`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!delTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(delTarget.id);
      toast(`Account "${delTarget.email}" deleted.`);
      setDelTarget(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const copyCredentials = async () => {
    if (!modalUser) return;
    const text = `KOLEKT Admin Login\nURL: ${window.location.origin}/admin/login\nEmail: ${modalUser.email}\nPassword: ${modalUser.password || '(unchanged)'}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCred(true);
      window.setTimeout(() => setCopiedCred(false), 2000);
    } catch {
      toast('Unable to copy to clipboard.', 'error');
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Admin Accounts"
        description="Create, edit, deactivate, or delete team login accounts and assign role-based permissions for accessing KOLEKT CMS."
        actions={
          <button type="button" onClick={openCreateModal} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            Add Login Account
          </button>
        }
      />

      {/* Filter Tabs + Search */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'all', label: 'All Accounts' },
            { key: 'super_admin', label: 'Super Admin' },
            { key: 'administrator', label: 'Administrator' },
            { key: 'content_editor', label: 'Content Editor' },
            { key: 'catalog_manager', label: 'Catalog Manager' },
          ].map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'border border-[#EAEAEA] bg-[#FAFAFA] text-[#525252] hover:text-[#171717]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] ${active ? 'text-white/75' : 'text-[#A3A3A3]'}`}>
                  {roleCounts[tab.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="h-8 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-8 pr-8 text-xs text-[#171717] placeholder-[#737373] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#171717]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading label="Loading admin accounts..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">User</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Last Login</th>
                  <th className="px-3 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const canModify = isCurrentSuperAdmin || u.role !== 'super_admin';
                  return (
                    <tr key={u.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAEAEA] bg-[#F8F8F8] text-xs font-semibold text-[#171717]">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#171717]">{u.name}</span>
                              {isSelf && <StatusBadge tone="green">You</StatusBadge>}
                            </div>
                            <p className="text-[11px] text-[#737373]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="inline-flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#737373]" />
                          <span className="font-medium text-[#171717]">
                            {ROLE_INFO[u.role]?.label || u.role}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {canModify && !isSelf ? (
                          <button
                            type="button"
                            onClick={() => handleQuickToggleActive(u)}
                            className="cursor-pointer"
                            title="Click to toggle status"
                          >
                            <StatusBadge tone={u.is_active ? 'green' : 'red'}>
                              {u.is_active ? 'Active' : 'Inactive'}
                            </StatusBadge>
                          </button>
                        ) : (
                          <StatusBadge tone={u.is_active ? 'green' : 'red'}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </StatusBadge>
                        )}
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        {u.last_login_at
                          ? new Date(u.last_login_at.replace(' ', 'T') + 'Z').toLocaleString()
                          : 'Never'}
                      </td>
                      <td className="px-3 py-3 text-[#737373]">
                        {u.created_at
                          ? new Date(u.created_at.replace(' ', 'T') + 'Z').toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {canModify ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(u)}
                                className={`${btnSecondary} px-2.5 py-1`}
                              >
                                Edit
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  onClick={() => setDelTarget(u)}
                                  title="Delete account"
                                  className={`${btnDanger} px-2 py-1`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-[11px] text-[#A3A3A3]">Protected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#737373]">
                      No accounts match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalUser !== null}
        title={modalUser?.id ? `Edit Account: ${modalUser.name}` : 'Create New Login Account'}
        description="Accounts created here can immediately sign in at /admin/login with their email and password."
        onClose={() => setModalUser(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalUser(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : modalUser?.id ? 'Save Changes' : 'Create Account'}
            </button>
          </>
        }
      >
        {modalUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Full Name" required>
                <TextInput
                  autoFocus
                  value={modalUser.name}
                  onChange={(e) => setModalUser({ ...modalUser, name: e.target.value })}
                  placeholder="e.g. Budi Santoso"
                />
              </FormField>
              <FormField label="Login Email" required>
                <TextInput
                  type="email"
                  value={modalUser.email}
                  onChange={(e) => setModalUser({ ...modalUser, email: e.target.value })}
                  placeholder="budi@1slabs.my.id"
                />
              </FormField>
            </div>

            <FormField
              label="Role & Access Scope"
              hint={ROLE_INFO[modalUser.role]?.description}
            >
              <SelectInput
                value={modalUser.role}
                onChange={(e) => setModalUser({ ...modalUser, role: e.target.value as AdminRole })}
              >
                {isCurrentSuperAdmin && (
                  <option value="super_admin">Super Admin (Full system access)</option>
                )}
                <option value="administrator">Administrator (Website + Catalog + Users)</option>
                <option value="content_editor">Content Editor (Visual Studio, Pages, Banners, SEO)</option>
                <option value="catalog_manager">Catalog Manager (Products, Categories, Brands, Collections)</option>
              </SelectInput>
            </FormField>

            <FormField
              label={modalUser.id ? 'Reset Password (leave blank to keep current)' : 'Password (min. 8 characters)'}
              required={!modalUser.id}
            >
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <TextInput
                    type={showPw ? 'text' : 'password'}
                    value={modalUser.password}
                    onChange={(e) => setModalUser({ ...modalUser, password: e.target.value })}
                    placeholder={modalUser.id ? 'Leave blank to keep existing password' : 'Enter min. 8 characters'}
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => !p)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717]"
                  >
                    {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setModalUser({ ...modalUser, password: generateStrongPassword() });
                    setShowPw(true);
                  }}
                  className={`${btnSecondary} shrink-0`}
                  title="Generate strong random password"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Generate
                </button>
                {modalUser.password && (
                  <button
                    type="button"
                    onClick={copyCredentials}
                    className={`${btnSecondary} shrink-0`}
                    title="Copy login email & password"
                  >
                    {copiedCred ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedCred ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            </FormField>

            {modalUser.id !== currentUser?.id && (
              <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
                <ToggleSwitch
                  label="Account Active"
                  description="Deactivating immediately logs out this user and blocks login."
                  checked={modalUser.is_active}
                  onChange={(v) => setModalUser({ ...modalUser, is_active: v })}
                />
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={delTarget !== null}
        title="Delete Login Account"
        message={`Permanently delete "${delTarget?.name}" (${delTarget?.email})? This user will immediately lose access to the admin dashboard.`}
        confirmLabel="Delete Account"
        danger
        busy={deleting}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
