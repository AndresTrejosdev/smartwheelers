export interface Location {
  lat: number;
  lng: number;
}
export interface Geofence {
  enabled: boolean;
  center_lat: number;
  center_lng: number;
  radius: number;
}
export interface Scooter {
  id: string;
  location: Location;
  battery: number;
  locked: boolean;
  motion_detected: boolean;
  speed: number;
  timestamp: Date;
  geofence: Geofence;
}
export const defaultScooter: Scooter = {
  id: '',
  location: { lat: 0, lng: 0 },
  battery: 0,
  locked: true,
  motion_detected: false,
  speed: 0,
  timestamp: new Date(),
  geofence: { enabled: false, center_lat: 0, center_lng: 0, radius: 1000 },
};
export function scooterFromFirestore(id: string, data: any): Scooter {
  return {
    id,
    location: { lat: data?.location?.lat ?? 0, lng: data?.location?.lng ?? 0 },
    battery: data?.battery ?? 0,
    locked: data?.locked ?? true,
    motion_detected: data?.motion_detected ?? false,
    speed: data?.speed ?? 0,
    timestamp: data?.timestamp?.toDate?.() ?? new Date(),
    geofence: { enabled: data?.geofence?.enabled ?? false, center_lat: data?.geofence?.center_lat ?? 0, center_lng: data?.geofence?.center_lng ?? 0, radius: data?.geofence?.radius ?? 1000 },
  };
}
