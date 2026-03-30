export interface RoutePoint {
  lat: number;
  lng: number;
  timestamp: Date;
}
export interface Route {
  id: string;
  scooter_id: string;
  points: RoutePoint[];
  start_time: Date;
  end_time: Date;
}
export function routeFromFirestore(id: string, data: any): Route {
  const points = (data?.points ?? []).map((p: any) => ({ lat: p?.lat ?? 0, lng: p?.lng ?? 0, timestamp: p?.timestamp?.toDate?.() ?? new Date() }));
  return { id, scooter_id: data?.scooter_id ?? '', points, start_time: data?.start_time?.toDate?.() ?? new Date(), end_time: data?.end_time?.toDate?.() ?? new Date() };
}
export function calculateRouteDistance(points: RoutePoint[]): number {
  if (!points || points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += getDistanceBetweenPoints(points[i].lat, points[i].lng, points[i+1].lat, points[i+1].lng);
  }
  return total;
}
export function calculateRouteDuration(route: Route): number {
  return Math.max(0, (route.end_time.getTime() - route.start_time.getTime()) / 1000 / 60);
}
function getDistanceBetweenPoints(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371e3;
  const p1 = lat1 * Math.PI/180;
  const p2 = lat2 * Math.PI/180;
  const dp = (lat2-lat1) * Math.PI/180;
  const dl = (lng2-lng1) * Math.PI/180;
  const a = Math.sin(dp/2)*Math.sin(dp/2) + Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)*Math.sin(dl/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
