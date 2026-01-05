import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface UserProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  company: string | null;
  phone: string | null;
  tier: number;
  tier_name: string;
  payment_status: string;
  subscription_end_date: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

interface ProfileState {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export function useProfile() {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<ProfileState>({
    profile: null,
    loading: true,
    error: null
  });

  const fetchProfile = useCallback(async () => {
    if (!user?.id) {
      setState({ profile: null, loading: false, error: null });
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      setState({
        profile: data as UserProfile | null,
        loading: false,
        error: null
      });
    } catch (error: any) {
      setState({
        profile: null,
        loading: false,
        error: error.message || 'Failed to fetch profile'
      });
    }
  }, [user?.id]);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    if (!user?.id) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update(updates as any)
        .eq('user_id', user.id);

      if (error) throw error;

      await fetchProfile();
      return { error: null };
    } catch (error: any) {
      return { error: error.message || 'Failed to update profile' };
    }
  }, [user?.id, fetchProfile]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
    } else {
      setState({ profile: null, loading: false, error: null });
    }
  }, [isAuthenticated, fetchProfile]);

  return {
    ...state,
    refetch: fetchProfile,
    updateProfile
  };
}