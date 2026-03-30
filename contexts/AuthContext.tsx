import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUser } from '../services/firestoreService';
import { User } from '../models/User';
import { loginUser, logoutUser, registerUser, resetPassword, RegisterData } from '../services/authService';
interface AuthContextType { user: FirebaseUser | null; userProfile: User | null; loading: boolean; login: (email: string, password: string) => Promise<void>; register: (data: RegisterData) => Promise<void>; logout: () => Promise<void>; sendPasswordReset: (email: string) => Promise<void>; }
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) { try { const profile = await getUser(firebaseUser.uid); setUserProfile(profile); } catch { setUserProfile(null); } }
      else { setUserProfile(null); }
      setLoading(false);
    });
    return unsubscribe;
  }, []);
  const login = async (email: string, password: string) => { await loginUser(email, password); };
  const register = async (data: RegisterData) => { await registerUser(data); };
  const logout = async () => { await logoutUser(); };
  const sendPasswordReset = async (email: string) => { await resetPassword(email); };
  return <AuthContext.Provider value={{ user, userProfile, loading, login, register, logout, sendPasswordReset }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
