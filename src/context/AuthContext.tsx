import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { products } from '../data/mockData';

export type Permission = {
  productId: string;
  visible: boolean;
  workflow: boolean;
  website: boolean;
  demo: boolean;
  deck: boolean;
  resources: boolean;
};
export type Action = Exclude<keyof Permission, 'productId' | 'visible'>;
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member';
  permissions: Permission[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setAccount: (user: User) => void;
  canView: (productId: string) => boolean;
  canAction: (productId: string, action: Action) => boolean;
  canViewDomain: (domainId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const normalizeUser = (value: unknown): User | null => {
  if (!value || typeof value !== 'object') return null;
  const account = value as Partial<User>;
  if (typeof account.email !== 'string' || typeof account.name !== 'string') return null;
  return {
    id: typeof account.id === 'string' ? account.id : '',
    email: account.email,
    name: account.name,
    role: account.role === 'admin' ? 'admin' : 'member',
    permissions: Array.isArray(account.permissions) ? account.permissions : []
  };
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const didCheckSession = useRef(false);

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/me`, { credentials: 'include', cache: 'no-store' });
      setUser(response.ok ? normalizeUser((await response.json()).user) : null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (didCheckSession.current) return;
    didCheckSession.current = true;
    void checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Login failed');
    setUser(normalizeUser(data.user));
  };

  const logout = async () => {
    try { await fetch(`${API_BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' }); }
    finally { setUser(null); }
  };

  const canView = (productId: string) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.permissions?.find(p => p.productId === productId)?.visible ?? true;
  };
  const canAction = (productId: string, action: Action) => {
    if (!canView(productId)) return false;
    if (user?.role === 'admin') return true;
    return user?.permissions?.find(p => p.productId === productId)?.[action] ?? false;
  };
  const canViewDomain = (domainId: string) => products.some(p => p.domainId === domainId && canView(p.id));

  return <AuthContext.Provider value={{ user, isAuthenticated: !!user, isAdmin: user?.role === 'admin', isLoading, login, logout, setAccount: setUser, canView, canAction, canViewDomain }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
