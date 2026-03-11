# Voluntracker

> **Automated volunteer hour tracking and supervisor verification for students** — iOS, Android & Web.

---

## ✨ Features (Current MVP)

| Feature | Description |
|---|---|
| 🔐 **Google + Microsoft Login** | Domain-restricted school account sign-in |
| ⏱️ **Live Timer** | START/STOP session timer with auto hour calculation |
| ✏️ **Manual Entry** | Log past sessions you forgot to track |
| 📋 **Supervisor Capture** | Academic (district search + auto-fill) or Regular flow |
| ⏳ **Approval Workflow** | Hours submitted as Pending, supervisor email sent with secure link |
| 📊 **History & Filters** | Full submission history with All / Pending / Approved / Rejected tabs |
| 📄 **PDF Transcript** | Downloadable and printable official volunteer transcript with QR verification |
| 🌙 **Dark Mode** | System-aware + manual toggle |
| 🎨 **Accent Colors** | 5 curated color themes (Teal, Blue, Purple, Red, Amber) |
| 🎯 **Goal Progress Bar** | Visual progress toward custom hour goal |
| 🔔 **Notifications** | Reminder toggle (hook ready for expo-notifications) |

---

## 🗂️ Project Structure

```
VoluntrackerApp/
├── App.tsx                         ← Root: providers + navigation
├── app.json                        ← Expo config (name, bundle IDs, splash)
├── FUTURE_FEATURES.md              ← Deferred ideas and roadmap notes
├── src/
│   ├── context/
│   │   ├── AuthContext.tsx         ← Google/Microsoft mock auth
│   │   ├── ThemeContext.tsx        ← Dark mode + accent color system
│   │   └── SubmissionsContext.tsx  ← Submissions state + mock data
│   ├── navigation/
│   │   └── AppNavigator.tsx        ← Auth-gated bottom tab navigator
│   ├── screens/
│   │   ├── LoginScreen.tsx         ← Sign-in screen
│   │   ├── DashboardScreen.tsx     ← Main screen (timer, hours, progress)
│   │   ├── HistoryScreen.tsx       ← Submission history with filters
│   │   ├── TranscriptScreen.tsx    ← PDF generation + preview
│   │   └── SettingsScreen.tsx      ← Theme, goal, notifications, sign out
│   ├── components/
│   │   ├── SubmissionCard.tsx      ← Reusable submission list item
│   │   ├── SupervisorModal.tsx     ← Post-session supervisor capture
│   │   └── ManualEntryModal.tsx    ← Manual past session entry
│   └── types/
│       └── index.ts                ← TypeScript interfaces
└── prototype/                      ← Original HTML/CSS/JS proof-of-concept
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- For iOS: a Mac with Xcode OR the Expo Go app on your iPhone
- For Android: Android Studio OR the Expo Go app

### Run Locally

```bash
cd VoluntrackerApp
npx expo start
```

- Press `w` to open in browser
- Scan QR code with **Expo Go** app for instant mobile preview

---

## 🔌 Phase 2: Connecting the Real Backend

The app currently runs on **mock data**. Here's exactly what needs to be swapped to go live:

### 1. Firebase Project Setup (Free — Spark Plan)
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project: `voluntracker`
3. Enable **Authentication** → Add providers: Google, Microsoft (Azure)
4. Enable **Firestore Database** → Start in production mode
5. Copy your Firebase config object

### 2. Install Firebase SDK
```bash
npx expo install firebase
```

### 3. Add `src/lib/firebase.ts`
```ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "voluntracker.firebaseapp.com",
  projectId: "voluntracker",
  storageBucket: "voluntracker.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### 4. Replace Mock Contexts
- `AuthContext.tsx` → Swap `signInWithGoogle` with `signInWithPopup(auth, new GoogleAuthProvider())`
- `SubmissionsContext.tsx` → Swap state with Firestore `collection('submissions')` queries

### 5. Email Verification (Resend)
- Sign up at [resend.com](https://resend.com) (free: 3,000 emails/month)
- Create a Firebase Cloud Function that triggers on new `pending` submission and calls the Resend API
- The email body includes: `https://voluntracker.app/verify?token=UUID`

### 6. Deploy
```bash
# Web (Firebase Hosting — free)
npx expo export -p web
firebase deploy

# Mobile (Expo EAS Build)
npx eas build --platform all
```

---

## 🗺️ Roadmap

See [`FUTURE_FEATURES.md`](./FUTURE_FEATURES.md) for all planned features including:
- Google + Microsoft account merge
- SMS/WhatsApp supervisor approval
- Supervisor mass approval panel
- Event host portal
- QR check-in at events
- Gamification (badges/milestones)
- And more...

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `expo` | Cross-platform React Native framework |
| `@react-navigation/native` | Navigation |
| `@react-navigation/bottom-tabs` | Bottom tab bar |
| `@expo/vector-icons` | Ionicons icon set |
| `expo-print` | PDF generation |
| `expo-sharing` | Share/save PDF |
| `@react-native-async-storage/async-storage` | Persisting theme preferences |
| `react-native-safe-area-context` | Safe area handling |

---

*Built with ❤️ — Voluntracker v1.0.0*
