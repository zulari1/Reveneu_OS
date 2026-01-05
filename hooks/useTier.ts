
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { API_KEY, SHEET_IDS } from '../constants';

export interface UserTier {
  tier: 1 | 2 | 3;
  tierName: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'None';
  accountStatus: 'active' | 'trial' | 'suspended';
  subscriptionEndDate: string | null;
  invoiceUrl: string | null;
  autoDowngrade: boolean;
}

interface TierState {
  data: UserTier | null;
  loading: boolean;
  error: string | null;
}

const DEFAULT_TIER: UserTier = {
  tier: 1,
  tierName: 'Starter',
  paymentStatus: 'None',
  accountStatus: 'trial',
  subscriptionEndDate: null,
  invoiceUrl: null,
  autoDowngrade: true
};

export function useTier() {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<TierState>({
    data: null,
    loading: true,
    error: null
  });
  
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchTierFromSheets = useCallback(async (email: string): Promise<UserTier | null> => {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_IDS.PAYMENT}/values/Sheet2!A2:Z?key=${API_KEY}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn('Failed to fetch payment sheet', response.status);
        return null;
      }
      
      const data = await response.json();
      const rows = data.values || [];
      
      const userRow = rows.find((row: string[]) => {
        return row[1]?.toLowerCase() === email.toLowerCase();
      });
      
      if (!userRow) return null;
      
      // Parse Columns
      // 1: Email, 4: Account_Status, 7: Current_Tier, 8: Tier_Name
      // 11: Tier_Expires_At, 12: Payment_Status, 16: Invoice_URL, 18: Auto_Downgrade

      let rawTier = 1;
      const tierVal = userRow[7];
      if (tierVal) {
          if (tierVal.includes('/')) rawTier = parseInt(tierVal.split('/')[0]);
          else rawTier = parseInt(tierVal);
      }

      const tierName = userRow[8] || 'Starter';
      const accountStatus = (userRow[4]?.toLowerCase() || 'trial') as UserTier['accountStatus'];
      const paymentStatus = (userRow[12] || 'None') as UserTier['paymentStatus'];
      const expiresAt = userRow[11];
      const invoiceUrl = userRow[16] || null;
      const autoDowngrade = userRow[18] === 'TRUE';

      if (accountStatus === 'suspended') {
          return { ...DEFAULT_TIER, accountStatus: 'suspended', tier: 1 };
      }

      let calculatedTier = rawTier;
      if (expiresAt) {
          const expiryDate = new Date(expiresAt);
          const today = new Date();
          if (today > expiryDate && autoDowngrade) {
              calculatedTier = 1;
          }
      }

      const finalTier = (calculatedTier >= 1 && calculatedTier <= 3 ? calculatedTier : 1) as 1 | 2 | 3;

      return {
        tier: finalTier,
        tierName: tierName,
        paymentStatus: paymentStatus,
        accountStatus: accountStatus,
        subscriptionEndDate: expiresAt || null,
        invoiceUrl: invoiceUrl,
        autoDowngrade: autoDowngrade
      };

    } catch (error) {
      console.error('Error fetching tier from sheets:', error);
      return null;
    }
  }, []);

  const syncToSupabase = useCallback(async (userId: string, tierData: UserTier) => {
      try {
          await supabase.from('user_profiles').update({
              tier: tierData.tier,
              tier_name: tierData.tierName,
              payment_status: tierData.paymentStatus,
              subscription_end_date: tierData.subscriptionEndDate
          }).eq('user_id', userId);
      } catch (err) {
          console.warn('Failed to sync tier to Supabase cache', err);
      }
  }, []);

  const fetchTier = useCallback(async () => {
    if (!user?.email || !user?.id) {
      if (isMounted.current) setState({ data: DEFAULT_TIER, loading: false, error: null });
      return;
    }

    // 1. STRATEGY: Cache First (Stale-While-Revalidate)
    // If we have no data in state, try to load from Supabase immediately to unblock UI.
    try {
        // We check 'state.data' via a functional update or just proceed blindly. 
        // Since this is inside useCallback, we rely on the side-effect of setState to not override newer data if possible,
        // but here we just want to show *something* ASAP.
        
        const { data: cached } = await supabase
            .from('user_profiles')
            .select('tier, tier_name, payment_status, subscription_end_date')
            .eq('user_id', user.id)
            .maybeSingle();

        if (cached && isMounted.current) {
             setState(prev => {
                 // Only use cache if we don't have data yet (Initial Load)
                 // This prevents the cache from overwriting fresh sheet data during a poll cycle
                 if (!prev.data) {
                     return {
                         ...prev,
                         loading: false, // Unblock UI immediately
                         data: {
                             ...DEFAULT_TIER,
                             tier: (cached.tier as 1 | 2 | 3) || 1,
                             tierName: cached.tier_name || 'Starter',
                             paymentStatus: (cached.payment_status as any) || 'None',
                             subscriptionEndDate: cached.subscription_end_date,
                             accountStatus: cached.payment_status === 'Paid' ? 'active' : 'trial' // Safe assumption
                         }
                     };
                 }
                 return prev;
             });
        }
    } catch (err) {
        console.warn("Supabase tier cache miss", err);
    }

    // 2. STRATEGY: Source of Truth (Google Sheets)
    // Always fetch fresh data to ensure accuracy and sync back to cache
    try {
      let tierData = await fetchTierFromSheets(user.email);
      
      // Fallback to default if not found in sheets
      if (!tierData) {
        tierData = DEFAULT_TIER;
      }

      if (isMounted.current) {
        setState({
            data: tierData,
            loading: false,
            error: null
        });
      }

      // 3. STRATEGY: Update Cache
      if (tierData) {
          syncToSupabase(user.id, tierData);
      }

    } catch (error) {
      // If sheet fails, we rely on whatever is in state (Cache or Default)
      if (isMounted.current) {
        setState(prev => ({
            ...prev,
            data: prev.data || DEFAULT_TIER,
            loading: false,
            // Only set error if we truly have no data
            error: prev.data ? null : 'Failed to fetch tier data'
        }));
      }
    }
  }, [user, fetchTierFromSheets, syncToSupabase]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTier();
      const interval = setInterval(fetchTier, 30000);
      return () => clearInterval(interval);
    } else {
      setState({ data: null, loading: false, error: null });
    }
  }, [isAuthenticated, fetchTier]);

  return {
    ...state,
    refetch: fetchTier
  };
}
