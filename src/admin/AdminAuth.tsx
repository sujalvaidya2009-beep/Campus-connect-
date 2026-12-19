import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useData } from '../app/providers/useAppContext';
import type { UserProfile } from '../data/types';
import { getSupabaseClient } from '../lib/supabase';
import { AdminAuthContext, type AdminAuthContextValue } from './adminAuthContext';

interface ProfileRow {
  id: string;
  role: string;
  club_id: string | null;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { repository } = useData();
  const mode = repository.mode;
  const supabaseClient = useMemo(
    () => (mode === 'supabase' ? getSupabaseClient() : null),
    [mode],
  );

  const [loading, setLoading] = useState(mode === 'supabase');
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfile = useCallback(
    async (userId: string) => {
      if (!supabaseClient) return;
      const { data, error } = await supabaseClient
        .from('profiles')
        .select('id, role, club_id')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        setProfile(null);
        setAuthError(`Could not verify admin role: ${error.message}`);
        return;
      }

      if (!data) {
        setProfile(null);
        setAuthError('Your account does not have an assigned admin or club lead role.');
        return;
      }

      const row = data as ProfileRow;
      if (row.role !== 'admin' && row.role !== 'club_lead') {
        setProfile(null);
        setAuthError('Your account role is not authorized to access the admin dashboard.');
        return;
      }

      setAuthError(null);
      setProfile({
        id: row.id,
        role: row.role,
        clubId: row.club_id ?? undefined,
      });
    },
    [supabaseClient],
  );

  useEffect(() => {
    if (mode !== 'supabase' || !supabaseClient) {
      setLoading(false);
      return;
    }

    let active = true;
    const init = async () => {
      const { data, error } = await supabaseClient.auth.getSession();
      if (!active) return;
      if (error) {
        setAuthError(error.message);
        setLoading(false);
        return;
      }

      const sessionUser = data.session?.user ?? null;
      setEmail(sessionUser?.email ?? null);
      if (sessionUser) {
        await loadProfile(sessionUser.id);
      } else {
        setProfile(null);
        setAuthError(null);
      }
      if (active) setLoading(false);
    };
    void init();

    const { data: listener } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      setEmail(nextUser?.email ?? null);
      if (nextUser) {
        void loadProfile(nextUser.id);
      } else {
        setProfile(null);
        setAuthError(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [mode, supabaseClient, loadProfile]);

  const signIn = useCallback(
    async (userEmail: string, password: string): Promise<{ error: string | null }> => {
      if (mode !== 'supabase' || !supabaseClient) {
        return { error: null };
      }

      setAuthError(null);
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: userEmail.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { error: error.message };
      }

      if (data.user) {
        setEmail(data.user.email ?? null);
        await loadProfile(data.user.id);
      }

      return { error: null };
    },
    [mode, supabaseClient, loadProfile],
  );

  const signOut = useCallback(async () => {
    if (mode === 'supabase' && supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    setEmail(null);
    setProfile(null);
    setAuthError(null);
  }, [mode, supabaseClient]);

  const isLocalDemo = mode === 'local';
  const isAuthenticated = isLocalDemo || Boolean(email);
  const isAuthorized = isLocalDemo || Boolean(profile);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      mode,
      loading,
      email,
      profile,
      authError,
      isAuthenticated,
      isAuthorized,
      signIn,
      signOut,
    }),
    [mode, loading, email, profile, authError, isAuthenticated, isAuthorized, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
