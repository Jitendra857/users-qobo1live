import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

export type PortalRole =
  | 'super_admin'
  | 'country_manager'
  | 'bd'
  | 'agency'
  | 'cs'
  | 'monitor';

export interface PortalUser {
  id: string;
  source: 'admin' | 'bdm_member' | 'agency_owner';
  role: PortalRole;
  username: string;
  fullName: string;
  country?: string | null;
  email?: string | null;
  phone?: string | null;
  magicId?: string | null;
  agencyId?: string | null;
  agencyCode?: string | null;
}

interface AuthContextValue {
  user: PortalUser | null;
  loading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setSession: (token: string, user: PortalUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<PortalUser | null>(() => {
    const raw = localStorage.getItem('bdm_portal_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (localStorage.getItem('bdm_portal_theme') as 'light' | 'dark') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bdm_portal_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem('bdm_portal_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setUser(res.data.data);
          localStorage.setItem('bdm_portal_user', JSON.stringify(res.data.data));
        }
      })
      .catch(() => {
        localStorage.removeItem('bdm_portal_token');
        localStorage.removeItem('bdm_portal_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setSession = (token: string, nextUser: PortalUser) => {
    localStorage.setItem('bdm_portal_token', token);
    localStorage.setItem('bdm_portal_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('bdm_portal_token');
    localStorage.removeItem('bdm_portal_user');
    setUser(null);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <AuthContext.Provider value={{ user, loading, theme, toggleTheme, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
