import { createContext, useContext } from 'react';
import type { UserProfile } from '../data/types';

export interface AdminAuthContextValue {
  mode: 'local' | 'supabase';
  loading: boolean;
  email: string | null;
  profile: UserProfile | null;
  authError: string | null;
  isAuthenticated: boolean;
  isAuthorized: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
