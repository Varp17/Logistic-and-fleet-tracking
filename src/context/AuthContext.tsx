import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User, UserRole } from '../types';
import { mockUsers } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = sessionStorage.getItem('lft_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((email: string, _password: string): boolean => {
    const found = mockUsers.find(u => u.email === email);
    if (found) {
      setUser(found);
      sessionStorage.setItem('lft_user', JSON.stringify(found));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('lft_user');
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    const found = mockUsers.find(u => u.role === role);
    if (found) {
      setUser(found);
      sessionStorage.setItem('lft_user', JSON.stringify(found));
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, switchRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const getRoleLabel = (role: UserRole): string => {
  const labels: Record<UserRole, string> = {
    customer: 'Customer',
    driver: 'Driver',
    fleet_manager: 'Fleet Manager',
    warehouse: 'Warehouse Staff',
    admin: 'Administrator',
  };
  return labels[role];
};

export const getRoleColor = (role: UserRole): string => {
  const colors: Record<UserRole, string> = {
    customer: '#6366f1',
    driver: '#f59e0b',
    fleet_manager: '#10b981',
    warehouse: '#3b82f6',
    admin: '#ef4444',
  };
  return colors[role];
};
