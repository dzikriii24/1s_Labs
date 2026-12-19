import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminApi, setAdminCsrfToken } from '../api';
import type { AdminUser } from '../types';

interface AdminContextValue {
  user: AdminUser | null;
  loading: boolean;
  pendingDraftCount: number;
  setPendingDraftCount: (n: number) => void;
  refreshDraftCount: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  can: (permission: string) => boolean;
}

const AdminContext = createContext<AdminContextValue>({
  user: null,
  loading: true,
  pendingDraftCount: 0,
  setPendingDraftCount: () => {},
  refreshDraftCount: async () => {},
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
  can: () => false,
});

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingDraftCount, setPendingDraftCount] = useState(0);

  const refreshDraftCount = useCallback(async () => {
    try {
      const res = await adminApi.getAllConfig();
      const count = Object.values(res.configs).filter((c) => c.has_draft).length;
      setPendingDraftCount(count);
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await adminApi.me();
      setAdminCsrfToken(res.csrf_token);
      setUser(res.user);
      refreshDraftCount();
    } catch {
      setAdminCsrfToken('');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshDraftCount]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await adminApi.login(email, password);
    setAdminCsrfToken(res.csrf_token);
    setUser(res.user);
    await refreshDraftCount();
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } finally {
      setAdminCsrfToken('');
      setUser(null);
      setPendingDraftCount(0);
    }
  };

  const can = useCallback(
    (permission: string) => {
      if (!user) return false;
      return user.permissions.includes('*') || user.permissions.includes(permission);
    },
    [user]
  );

  return (
    <AdminContext.Provider
      value={{
        user,
        loading,
        pendingDraftCount,
        setPendingDraftCount,
        refreshDraftCount,
        login,
        logout,
        refreshUser,
        can,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminContext);
}
