import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
  FormField,
  SectionCard,
  SelectInput,
  StatusBadge,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';

export function ProfileSecurityPage({ mode = 'profile' }: { mode?: 'profile' | 'security' }) {
  const { user, refreshUser, can } = useAdminAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currPw, setCurrPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [sessions, setSessions] = useState<
    { id: number; ip_address: string | null; user_agent: string | null; last_used_at: string; is_current: boolean }[]
  >([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [userModal, setUserModal] = useState<{
    id?: number;
    name: string;
    email: string;
    role: AdminRole;
    is_active: boolean;
    password: string;
  } | null>(null);

  const isSuperAdmin = can('users');

  const loadExtra = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminApi.getSessions(),
      isSuperAdmin ? adminApi.getUsers() : Promise.resolve({ ok: true, users: [] as AdminUser[] }),
    ])
      .then(([s, u]) => {
        setSessions(s.sessions);
        setAdminUsers(u.users);
      })
      .finally(() => setLoading(false));
  }, [isSuperAdmin]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    loadExtra();
  }, [user, loadExtra]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await adminApi.updateProfile({ name, email });
      await refreshUser();
      toast('Profile updated.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePw = async () => {
    if (newPw.length < 10) return toast('New password must be at least 10 characters.', 'error');
    setSavingPw(true);
    try {
      const res = await adminApi.changePassword(currPw, newPw);
      setCurrPw('');
      setNewPw('');
      toast(res.message);
      loadExtra();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Password change failed.', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const saveAdminUser = async () => {
    if (!userModal) return;
    try {
      if (userModal.id) {
        await adminApi.updateUser(userModal.id, {
          name: userModal.name,
          email: userModal.email,
          role: userModal.role,
          is_active: userModal.is_active,
          password: userModal.password || undefined,
        });
      } else {
        await adminApi.createUser({
          name: userModal.name,
          email: userModal.email,
          role: userModal.role,
          password: userModal.password,
        });
      }
      toast('Admin account saved.');
      setUserModal(null);
      loadExtra();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  if (loading) return <AdminLoading />;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={mode === 'security' ? 'Security & Role Access' : 'Admin Account & Security'}
        description="Manage your administrator profile, change password, inspect active sessions, and manage role-based staff accounts."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="My Profile">
          <div className="space-y-4">
            <FormField label="Full Name">
              <TextInput value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="Email Address">
              <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </FormField>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[#737373]">
                Role: <strong className="capitalize text-[#171717]">{user?.role.replace(/_/g, ' ')}</strong>
              </span>
              <button type="button" disabled={savingProfile} onClick={handleSaveProfile} className={btnPrimary}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Change Password">
          <div className="space-y-4">
            <FormField label="Current Password">
              <TextInput type="password" value={currPw} onChange={(e) => setCurrPw(e.target.value)} />
            </FormField>
            <FormField label="New Password" hint="Minimum 10 characters. Revokes other active sessions.">
              <TextInput type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            </FormField>
            <div className="flex justify-end">
              <button type="button" disabled={savingPw || !currPw || !newPw} onClick={handleChangePw} className={btnPrimary}>
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Active Sessions">
        <div className="divide-y divide-[#EAEAEA]">
          {sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#171717]">{s.ip_address || 'Unknown IP'}</span>
                  {s.is_current && <StatusBadge tone="green">Current Session</StatusBadge>}
                </div>
                <p className="mt-0.5 max-w-xl truncate text-[11px] text-[#737373]">{s.user_agent}</p>
              </div>
              {!s.is_current && (
                <button
                  type="button"
                  onClick={async () => {
                    await adminApi.revokeSession(s.id);
                    toast('Session revoked.');
                    loadExtra();
                  }}
                  className={btnDanger}
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {isSuperAdmin && (
        <SectionCard
          title="Administrator Accounts & RBAC Roles"
          description="Only Super Admins can create, assign roles to, or deactivate administrator accounts. Public registration is permanently disabled."
          actions={
            <button
              type="button"
              onClick={() => setUserModal({ name: '', email: '', role: 'content_editor', is_active: true, password: '' })}
              className={btnPrimary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Admin
            </button>
          }
        >
          <div className="divide-y divide-[#EAEAEA]">
            {adminUsers.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#171717]">{u.name}</span>
                    <StatusBadge tone="neutral">{u.role.replace(/_/g, ' ')}</StatusBadge>
                    {!u.is_active && <StatusBadge tone="red">Inactive</StatusBadge>}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#737373]">{u.email}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setUserModal({ id: u.id, name: u.name, email: u.email, role: u.role, is_active: u.is_active, password: '' })
                    }
                    className={`${btnSecondary} px-2.5 py-1`}
                  >
                    Edit
                  </button>
                  {u.id !== user?.id && (
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteUser(u.id);
                        toast('Account removed.');
                        loadExtra();
                      }}
                      className={`${btnDanger} px-2 py-1`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <AdminModal
        open={userModal !== null}
        title={userModal?.id ? 'Edit Administrator' : 'Create Administrator'}
        onClose={() => setUserModal(null)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setUserModal(null)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={saveAdminUser} className={btnPrimary}>Save Account</button>
          </>
        }
      >
        {userModal && (
          <div className="space-y-4">
            <FormField label="Full Name" required>
              <TextInput value={userModal.name} onChange={(e) => setUserModal({ ...userModal, name: e.target.value })} />
            </FormField>
            <FormField label="Email Address" required>
              <TextInput type="email" value={userModal.email} onChange={(e) => setUserModal({ ...userModal, email: e.target.value })} />
            </FormField>
            <FormField label="Role">
              <SelectInput value={userModal.role} onChange={(e) => setUserModal({ ...userModal, role: e.target.value as AdminRole })}>
                {user?.role === 'super_admin' && <option value="super_admin">Super Admin (Full access)</option>}
                <option value="administrator">Administrator (Website + Catalog + Users)</option>
                <option value="content_editor">Content Editor (Pages, Banners, Nav, Footer)</option>
                <option value="catalog_manager">Catalog Manager (Products, Brands, Collections, Media)</option>
              </SelectInput>
            </FormField>
            <FormField label={userModal.id ? 'Reset Password (optional)' : 'Password (min. 8 chars)'} required={!userModal.id}>
              <TextInput type="password" value={userModal.password} onChange={(e) => setUserModal({ ...userModal, password: e.target.value })} />
            </FormField>
            {userModal.id && userModal.id !== user?.id && (
              <ToggleSwitch label="Account Active" checked={userModal.is_active} onChange={(v) => setUserModal({ ...userModal, is_active: v })} />
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
