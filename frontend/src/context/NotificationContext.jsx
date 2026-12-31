import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { activityService } from '../services/activityService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    try {
      const { activities } = await activityService.list({ limit: 8 });
      setItems(activities);
      const lastSeen = localStorage.getItem('talentdesk_notifications_seen_at');
      if (!lastSeen) {
        setUnreadCount(Math.min(activities.length, 4));
      } else {
        const seenTime = new Date(lastSeen).getTime();
        setUnreadCount(activities.filter((item) => new Date(item.createdAt).getTime() > seenTime).length);
      }
    } catch {
      return;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAllRead = useCallback(() => {
    localStorage.setItem('talentdesk_notifications_seen_at', new Date().toISOString());
    setUnreadCount(0);
  }, []);

  const pushLocalNotification = useCallback(() => {
    loadNotifications();
  }, [loadNotifications]);

  const value = useMemo(
    () => ({
      items,
      unreadCount,
      loading,
      markAllRead,
      refreshNotifications: pushLocalNotification
    }),
    [items, unreadCount, loading, markAllRead, pushLocalNotification]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside NotificationProvider');
  }
  return ctx;
};
