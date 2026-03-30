import { doc, getDoc, updateDoc, collection, query, where, orderBy, getDocs, onSnapshot, Timestamp, Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';
import { Scooter, scooterFromFirestore, Geofence } from '../models/Scooter';
import { Route, routeFromFirestore } from '../models/Route';
import { User, userFromFirestore, NotificationPreferences } from '../models/User';
export function subscribeToScooter(scooterId: string, callback: (scooter: Scooter) => void, errorCallback: (error: Error) => void): Unsubscribe {
  const ref = doc(db, 'scooters', scooterId);
  return onSnapshot(ref, (snap) => { if (snap.exists()) { callback(scooterFromFirestore(snap.id, snap.data())); } else { errorCallback(new Error('Scooter not found')); } }, errorCallback);
}
export async function updateScooterLock(scooterId: string, locked: boolean): Promise<void> {
  try { await updateDoc(doc(db, 'scooters', scooterId), { locked }); } catch (e: any) { throw new Error(e?.message ?? 'Failed to update lock'); }
}
export async function updateScooterGeofence(scooterId: string, geofence: Geofence): Promise<void> {
  try { await updateDoc(doc(db, 'scooters', scooterId), { geofence }); } catch (e: any) { throw new Error(e?.message ?? 'Failed to update geofence'); }
}
export async function getRoutes(scooterId: string, startDate: Date, endDate: Date): Promise<Route[]> {
  try {
    const q = query(collection(db, 'routes'), where('scooter_id', '==', scooterId), where('start_time', '>=', Timestamp.fromDate(startDate)), where('start_time', '<=', Timestamp.fromDate(endDate)), orderBy('start_time', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => routeFromFirestore(d.id, d.data()));
  } catch (e: any) { throw new Error(e?.message ?? 'Failed to fetch routes'); }
}
export async function getRoute(routeId: string): Promise<Route | null> {
  try {
    const snap = await getDoc(doc(db, 'routes', routeId));
    return snap.exists() ? routeFromFirestore(snap.id, snap.data()) : null;
  } catch (e: any) { throw new Error(e?.message ?? 'Failed to fetch route'); }
}
export async function getUser(uid: string): Promise<User | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? userFromFirestore(snap.id, snap.data()) : null;
  } catch (e: any) { throw new Error(e?.message ?? 'Failed to fetch user'); }
}
export async function updateUserNotificationPreferences(uid: string, prefs: NotificationPreferences): Promise<void> {
  try { await updateDoc(doc(db, 'users', uid), { notification_prefs: prefs }); } catch (e: any) { throw new Error(e?.message); }
}
export async function updateUserFCMToken(uid: string, fcmToken: string): Promise<void> {
  try { await updateDoc(doc(db, 'users', uid), { fcm_token: fcmToken }); } catch (e: any) { throw new Error(e?.message); }
}
