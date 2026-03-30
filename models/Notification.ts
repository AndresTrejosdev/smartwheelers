export type NotificationType = 'motion_alert' | 'geofence_alert' | 'battery_alert';
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: Date;
  read: boolean;
}
export function createNotification(type: NotificationType, title: string, body: string): AppNotification {
  return { id: Date.now() + '_' + Math.random().toString(36).substr(2,9), type, title, body, timestamp: new Date(), read: false };
}
export function getNotificationIcon(type: NotificationType): string {
  switch(type) {
    case 'motion_alert': return 'alert-circle';
    case 'geofence_alert': return 'map-marker-radius';
    case 'battery_alert': return 'battery-alert';
    default: return 'bell';
  }
}
export function getNotificationColor(type: NotificationType): string {
  switch(type) {
    case 'motion_alert': return '#D32F2F';
    case 'geofence_alert': return '#FF8F00';
    case 'battery_alert': return '#FFC107';
    default: return '#757575';
  }
}
