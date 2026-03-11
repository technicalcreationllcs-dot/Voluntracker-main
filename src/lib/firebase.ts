// ─────────────────────────────────────────────────────────────
// src/lib/firebase.ts
//
// SETUP INSTRUCTIONS:
//  1. Go to https://console.firebase.google.com/
//  2. Create a new project named "Voluntracker"
//  3. Add a Web app  (</> icon) and copy the config values below
//  4. In Authentication → Sign-in method, enable:
//       - Google
//       - Microsoft (copy the Azure App Client ID + Secret)
//  5. In Firestore Database → Create database (start in test mode)
//  6. Replace every value below with your real values
// ─────────────────────────────────────────────────────────────

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
  browserLocalPersistence,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ──────────────────────────────────────────
// 🔑 PASTE YOUR FIREBASE CONFIG HERE
// ──────────────────────────────────────────
const firebaseConfig = {
  apiKey:            "REPLACE_WITH_YOUR_API_KEY",
  authDomain:        "REPLACE_WITH_YOUR_AUTH_DOMAIN",       // e.g. voluntracker.firebaseapp.com
  projectId:         "REPLACE_WITH_YOUR_PROJECT_ID",        // e.g. voluntracker-abc12
  storageBucket:     "REPLACE_WITH_YOUR_STORAGE_BUCKET",    // e.g. voluntracker-abc12.appspot.com
  messagingSenderId: "REPLACE_WITH_YOUR_MESSAGING_SENDER_ID",
  appId:             "REPLACE_WITH_YOUR_APP_ID",
};

// ──────────────────────────────────────────
// Initialize Firebase (safe for hot reload)
// ──────────────────────────────────────────
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Auth — use AsyncStorage persistence on native, localStorage on web
export const auth = Platform.OS === 'web'
  ? (() => { const a = getAuth(app); a.setPersistence(browserLocalPersistence); return a; })()
  : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

// Firestore
export const db = getFirestore(app);

export default app;
