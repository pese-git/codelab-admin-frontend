'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { JWTClaims } from '@/lib/api/types';
import { parseJWT, isTokenExpired } from '@/lib/auth/jwt-utils';

interface AuthState {
  isAuthenticated: boolean;
  user: JWTClaims | null;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (accessToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
  });

  // Проверка текущей сессии при монтировании
  const checkAuth = useCallback(async () => {
    try {
      // Проверяем наличие токена через API route
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          const claims = parseJWT(data.token);
          if (claims && !isTokenExpired(data.token)) {
            setState({
              isAuthenticated: true,
              user: claims,
              isLoading: false,
            });
            return;
          }
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }

    setState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(
    async (accessToken: string) => {
      try {
        // Сохраняем токен в HttpOnly cookie через API route
        const response = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: accessToken }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to save session');
        }

        const claims = parseJWT(accessToken);
        setState({
          isAuthenticated: true,
          user: claims,
          isLoading: false,
        });

        router.push('/admin/dashboard');
      } catch (error) {
        console.error('Login failed:', error);
        throw error;
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      // Удаляем токен из cookie через API route
      await fetch('/api/auth/session', {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }

    setState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });

    router.push('/login');
  }, [router]);

  const refreshAuth = useCallback(async () => {
    await checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
