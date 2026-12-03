'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  apiFetch,
  clearSession,
  getStoredUser,
  getToken,
  setSession,
  Usuario,
} from '@/services/api';

interface AuthContextValue {
  user: Usuario | null;
  loading: boolean;
  login: (correo: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = getToken();
    const stored = getStoredUser();
    if (token && stored) {
      setUser(stored);
    } else if (pathname !== '/login') {
      router.replace('/login');
    }
    setLoading(false);
  }, [pathname, router]);

  async function login(correo: string, password: string) {
    const res = await apiFetch<{ token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo, password }),
    });
    setSession(res.token, res.usuario);
    setUser(res.usuario);
    if (res.usuario.rol === 'MECANICO') {
      router.push('/ordenes');
    } else {
      router.push('/dashboard');
    }
  }

  function logout() {
    clearSession();
    setUser(null);
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
