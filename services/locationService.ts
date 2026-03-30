import { Location } from '../models/Scooter';
export function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371e3;
  const p1 = point1.lat * Math.PI/180;
  const p2 = point2.lat * Math.PI/180;
  const dp = (point2.lat-point1.lat) * Math.PI/180;
  const dl = (point2.lng-point1.lng) * Math.PI/180;
  const a = Math.sin(dp/2)*Math.sin(dp/2) + Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)*Math.sin(dl/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
export function isInsideGeofence(point: Location, center: Location, radius: number): boolean {
  return calculateDistance(point, center) <= radius;
}
export function formatDistance(meters: number): string {
  if (meters >= 1000) return (meters/1000).toFixed(1) + ' km';
  return Math.round(meters) + ' m';
}
export function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes/60);
    const m = Math.round(minutes%60);
    return m > 0 ? h + 'h ' + m + 'm' : h + 'h';
  }
  return Math.round(minutes) + 'm';
}
