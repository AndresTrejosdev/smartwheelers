export interface NotificationPreferences {
  motion_alerts: boolean;
  geofence_alerts: boolean;
  battery_alerts: boolean;
}
export interface User {
  uid: string;
  email: string;
  name: string;
  scooter_id: string;
  fcm_token?: string;
  notification_prefs: NotificationPreferences;
  createdAt: Date;
}
export const defaultNotificationPreferences: NotificationPreferences = {
  motion_alerts: true,
  geofence_alerts: true,
  battery_alerts: true,
};
export function userFromFirestore(uid: string, data: any): User {
  return {
    uid,
    email: data?.email ?? '',
    name: data?.name ?? '',
    scooter_id: data?.scooter_id ?? 'scooter_001',
    fcm_token: data?.fcm_token,
    notification_prefs: { motion_alerts: data?.notification_prefs?.motion_alerts ?? true, geofence_alerts: data?.notification_prefs?.geofence_alerts ?? true, battery_alerts: data?.notification_prefs?.battery_alerts ?? true },
    createdAt: data?.createdAt?.toDate?.() ?? new Date(),
  };
}
