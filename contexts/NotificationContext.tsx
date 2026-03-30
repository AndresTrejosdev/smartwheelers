import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AppNotification, createNotification, NotificationType } from '../models/Notification';
import { registerForPushNotifications } from '../services/notificationService';
import { useAuth } from './AuthContext';
import { updateUserFCMToken } from '../services/firestoreService';
const KEY = '@smartwheelers_notifications';
interface NotificationContextType { notifications: AppNotification[]; unreadCount: number; loading: boolean; addNotification: (type: NotificationType, title: string, body: string) => Promise<void>; markAsRead: (id: string) => Promise<void>; markAllAsRead: () => Promise<void>; clearAll: () => Promise<void>; }
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const notifRef = useRef<Notifications.Subscription>();
  const responseRef = useRef<Notifications.Subscription>();
  useEffect(() => { loadNotifications(); }, []);
  useEffect(() => { if (user) { registerForPushNotifications().then(token => { if (token && user) updateUserFCMToken(user.uid, token); }); } }, [user]);
  useEffect(() => {
    notifRef.current = Notifications.addNotificationReceivedListener(async (n) => {
      const { title, body, data } = n.request.content;
      await addNotification((data?.type as NotificationType) ?? 'motion_alert', title ?? 'Alert', body ?? '');
    });
    responseRef.current = Notifications.addNotificationResponseReceivedListener(() => {});
    return () => { notifRef.current?.remove(); responseRef.current?.remove(); };
  }, []);
  const loadNotifications = async () => {
    try { const s = await AsyncStorage.getItem(KEY); if (s) { setNotifications(JSON.parse(s).map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) }))); } }
    catch {} finally { setLoading(false); }
  };
  const save = async (n: AppNotification[]) => { try { await AsyncStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const addNotification = async (type: NotificationType, title: string, body: string) => {
    const n = createNotification(type, title, body);
    const updated = [n, ...notifications];
    setNotifications(updated); await save(updated);
  };
  const markAsRead = async (id: string) => { const u = notifications.map(n => n.id===id?{...n,read:true}:n); setNotifications(u); await save(u); };
  const markAllAsRead = async () => { const u = notifications.map(n => ({...n,read:true})); setNotifications(u); await save(u); };
  const clearAll = async () => { setNotifications([]); await AsyncStorage.removeItem(KEY); };
  const unreadCount = notifications.filter(n => !n.read).length;
  return <NotificationContext.Provider value={{ notifications, unreadCount, loading, addNotification, markAsRead, markAllAsRead, clearAll }}>{children}</NotificationContext.Provider>;
}
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
}
