import React, { createContext, useContext, useEffect, useState } from 'react';
import { Scooter, defaultScooter, Geofence } from '../models/Scooter';
import { subscribeToScooter, updateScooterLock, updateScooterGeofence } from '../services/firestoreService';
import { useAuth } from './AuthContext';
interface ScooterContextType { scooter: Scooter; loading: boolean; error: string | null; updateLock: (locked: boolean) => Promise<void>; updateGeofence: (geofence: Geofence) => Promise<void>; refetch: () => void; }
const ScooterContext = createContext<ScooterContextType | undefined>(undefined);
export function ScooterProvider({ children }: { children: React.ReactNode }) {
  const { userProfile } = useAuth();
  const [scooter, setScooter] = useState<Scooter>(defaultScooter);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!userProfile?.scooter_id) { setLoading(false); return; }
    setLoading(true);
    const unsubscribe = subscribeToScooter(userProfile.scooter_id, (s) => { setScooter(s); setLoading(false); setError(null); }, (err) => { setError(err?.message ?? 'Error'); setLoading(false); });
    return () => unsubscribe();
  }, [userProfile?.scooter_id]);
  const updateLock = async (locked: boolean) => {
    if (!userProfile?.scooter_id) throw new Error('No scooter ID');
    await updateScooterLock(userProfile.scooter_id, locked);
  };
  const updateGeofence = async (geofence: Geofence) => {
    if (!userProfile?.scooter_id) throw new Error('No scooter ID');
    await updateScooterGeofence(userProfile.scooter_id, geofence);
  };
  const refetch = () => setError(null);
  return <ScooterContext.Provider value={{ scooter, loading, error, updateLock, updateGeofence, refetch }}>{children}</ScooterContext.Provider>;
}
export function useScooter() {
  const context = useContext(ScooterContext);
  if (!context) throw new Error('useScooter must be used within ScooterProvider');
  return context;
}
