import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, updateProfile, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { defaultNotificationPreferences } from '../models/User';
export interface RegisterData { name: string; email: string; password: string; }
export async function registerUser(data: RegisterData): Promise<FirebaseUser> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
    const user = userCredential.user;
    await updateProfile(user, { displayName: data.name });
    await setDoc(doc(db, 'users', user.uid), { email: data.email, name: data.name, scooter_id: 'scooter_001', notification_prefs: defaultNotificationPreferences, createdAt: Timestamp.now() });
    return user;
  } catch (error: any) { throw new Error(error?.message ?? 'Registration failed'); }
}
export async function loginUser(email: string, password: string): Promise<FirebaseUser> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) { throw new Error(error?.message ?? 'Login failed'); }
}
export async function logoutUser(): Promise<void> {
  try { await signOut(auth); } catch (error: any) { throw new Error(error?.message ?? 'Logout failed'); }
}
export async function resetPassword(email: string): Promise<void> {
  try { await sendPasswordResetEmail(auth, email); } catch (error: any) { throw new Error(error?.message ?? 'Password reset failed'); }
}
export function getCurrentUser(): FirebaseUser | null { return auth.currentUser; }
