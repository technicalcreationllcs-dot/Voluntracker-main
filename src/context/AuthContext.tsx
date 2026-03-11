import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  OAuthProvider,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Platform, Alert } from 'react-native';
import { auth, db } from '../lib/firebase';

// ── Types ──────────────────────────────────────────────────────
export interface AppUser {
  uid:        string;
  name:       string;
  email:      string;
  photoURL?:  string;
  goalHours:  number;
  provider:   'google' | 'microsoft';
  school?:    string;
  createdAt:  Date;
}

interface AuthContextType {
  user:          AppUser | null;
  loading:       boolean;
  signInGoogle:  () => Promise<void>;
  signInMicrosoft: () => Promise<void>;
  signOut:       () => Promise<void>;
  updateGoal:    (hours: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);
export const useAuth = () => useContext(AuthContext);

// ── Helpers ────────────────────────────────────────────────────
const googleProvider    = new GoogleAuthProvider();
const microsoftProvider = new OAuthProvider('microsoft.com');

// Optional: restrict to a specific school domain
// googleProvider.setCustomParameters({ hd: 'yourschool.edu' });
// microsoftProvider.setCustomParameters({ tenant: 'YOUR_TENANT_ID' });

async function upsertUserDoc(fb: FirebaseUser, provider: 'google' | 'microsoft'): Promise<AppUser> {
  const ref  = doc(db, 'users', fb.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    // Existing user — return merged profile
    const data = snap.data();
    return {
      uid:       fb.uid,
      name:      fb.displayName ?? data.name ?? 'Student',
      email:     fb.email ?? data.email ?? '',
      photoURL:  fb.photoURL ?? data.photoURL,
      goalHours: data.goalHours ?? 60,
      provider:  data.provider ?? provider,
      school:    data.school,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
    };
  }

  // New user — create profile
  const newUser: Omit<AppUser, 'createdAt'> & { createdAt: any } = {
    uid:       fb.uid,
    name:      fb.displayName ?? 'Student',
    email:     fb.email ?? '',
    photoURL:  fb.photoURL ?? undefined,
    goalHours: 60,
    provider,
    school:    undefined,
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, newUser);
  return { ...newUser, createdAt: new Date() };
}

// ── Provider ───────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen to Firebase auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fb) => {
      if (fb) {
        try {
          // Determine provider from sign-in data
          const providerData = fb.providerData[0]?.providerId ?? '';
          const provider = providerData.includes('microsoft') ? 'microsoft' : 'google';
          const appUser = await upsertUserDoc(fb, provider);
          setUser(appUser);
        } catch (e) {
          console.error('AuthContext: error fetching user doc', e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // On web we also need to catch the redirect result on load
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    getRedirectResult(auth).catch(() => {/* already handled by onAuthStateChanged */});
  }, []);

  const triggerSignIn = async (provider: typeof googleProvider | typeof microsoftProvider, providerName: 'google' | 'microsoft') => {
    try {
      if (Platform.OS === 'web') {
        // Use popup on web for best UX
        await signInWithPopup(auth, provider);
      } else {
        // Use redirect on native (Expo)
        await signInWithRedirect(auth, provider);
      }
    } catch (e: any) {
      const msg = e?.message ?? 'Sign-in failed.';
      if (!msg.includes('popup-closed')) {
        Alert.alert('Sign-in Error', msg);
      }
    }
  };

  const signInGoogle    = () => triggerSignIn(googleProvider, 'google');
  const signInMicrosoft = () => triggerSignIn(microsoftProvider, 'microsoft');

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
  };

  const updateGoal = async (hours: number) => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid), { goalHours: hours }, { merge: true });
    setUser(prev => prev ? { ...prev, goalHours: hours } : prev);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInGoogle, signInMicrosoft, signOut, updateGoal }}>
      {children}
    </AuthContext.Provider>
  );
}
