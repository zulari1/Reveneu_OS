
import { useState, useEffect, useCallback, useRef } from 'react';
import { API_KEY, SHEET_IDS, RANGES } from '../constants';
import { AppNotification } from '../types';

interface NotificationsState {
  data: AppNotification[];
  loading: boolean;
  error: string | null;
}

export function useNotifications() {
  const [state, setState] = useState<NotificationsState>({
    data: [],
    loading: true,
    error: null
  });
  
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_IDS.ALERTS}/values/${RANGES.ALERTS}?key=${API_KEY}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn('Failed to fetch alerts sheet', response.status);
        return;
      }
      
      const resData = await response.json();
      const rows = resData.values || [];
      const now = new Date();

      const activeNotifications: AppNotification[] = rows.map((row: string[], idx: number) => {
          // Map columns based on structure:
          // 0: Alert_ID
          // 1: Alert_Type
          // 2: Priority
          // 3: Severity
          // 4: Message
          // 5: Active_From
          // 6: Active_Until
          // 7: Is_Dismissible
          
          return {
              id: row[0] || `alert-${idx}`,
              type: row[1] || 'info',
              priority: (row[2]?.toLowerCase() || 'low') as any,
              severity: (row[3]?.toLowerCase() || 'info') as any,
              message: row[4] || '',
              activeFrom: row[5],
              activeUntil: row[6],
              isDismissible: row[7] === 'TRUE'
          };
      }).filter((notification: AppNotification) => {
          // Filter logic: Must be currently active
          if (!notification.activeFrom || !notification.activeUntil) return false;
          
          // Parse Dates (Handle standard ISO or simple strings if possible)
          const from = new Date(notification.activeFrom);
          const until = new Date(notification.activeUntil);
          
          if (isNaN(from.getTime()) || isNaN(until.getTime())) return false;
          
          return now >= from && now <= until;
      });

      // Sort by Priority (High -> Medium -> Low) then by Expiry (Soonest first)
      activeNotifications.sort((a, b) => {
          const priorityWeight = { high: 3, medium: 2, low: 1 };
          const pDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
          if (pDiff !== 0) return pDiff;
          
          return new Date(a.activeUntil).getTime() - new Date(b.activeUntil).getTime();
      });

      if (isMounted.current) {
        setState({
            data: activeNotifications,
            loading: false,
            error: null
        });
      }

    } catch (error) {
      console.error('Error fetching notifications:', error);
      if (isMounted.current) {
          setState(prev => ({ ...prev, loading: false }));
      }
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    // Poll every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const activeCount = state.data.length;
  const hasHighPriority = state.data.some(n => n.priority === 'high');

  return {
    notifications: state.data,
    loading: state.loading,
    activeCount,
    hasHighPriority,
    refetch: fetchNotifications
  };
}
