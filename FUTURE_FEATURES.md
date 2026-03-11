# Voluntracker — Future Features & Deferred Ideas
> Last updated: March 10, 2026
> These are confirmed desirable features that are NOT in the MVP. Build these after the core product is stable.

---

## 🎨 1. Color Customization / Themes
**What:** Let users pick from a set of color themes (e.g., Teal, Blue, Purple, Red) or use a color wheel to set a custom accent color. High demand from student feedback.
**Implementation idea:**
- Store `userTheme` preference in Firestore under the user's profile doc.
- Use a React Context (`ThemeContext`) with a color token system — every accent color in the app references a single token, so swapping themes is instant.
- Offer 5-6 curated preset color palettes + a custom hex/color wheel option (use `react-native-color-picker`).
- Dark mode is separate from color theme — they stack on top of each other.

---

## 📍 2. QR Code Event Check-In (Fraud Prevention)
**What:** Organizations/events host a QR code at their site. Students scan it when they arrive and again when they leave. This generates a cryptographically verified, location-stamped session — much harder to fake.
**Implementation idea:**
- Org/event admin generates a session QR code from a web dashboard. QR contains a unique `eventId` and an expiry timestamp.
- Student scans with in-app QR scanner (`expo-barcode-scanner`, free) → app fetches event metadata from Firestore.
- Clock-in time and clock-out time are recorded server-side (via Cloud Function), not on the client — prevents tampering.
- Supervisor still receives the email confirmation, but it now includes a GPS-stamped verification note.
- **Advanced:** QR refreshes every 60 seconds (like a TOTP code) so students can't screenshot and share it. This requires the event admin to display a live-refreshing QR on a screen.

---

## 🗺️ 3. Discover Volunteer Opportunities (Map/Community Page)
**What:** A map or feed showing upcoming volunteer opportunities nearby. Students can browse and sign up.
**Implementation idea:**
- Use `expo-location` for the student's location, `react-native-maps` for the map view.
- Organizations can post opportunities via a simple web form (stored in Firestore under `/opportunities/`).
- Or integrate with VolunteerMatch API (free tier available) for pre-populated listings.

---

## ✍️ 4. Supervisor Digital Signature
**What:** Instead of just clicking "Approve," supervisors can physically sign with their finger on the verification web page.
**Implementation idea:**
- Use `signature_pad` JS library on the verification web page.
- Save signature as a base64 PNG to Firestore Storage.
- Embed the signature image in the PDF transcript.

---

## 🏅 5. Gamification — Badges & Milestones
**What:** Students earn badges for milestones (First Hour, 10 Hours, 50 Hours, etc.).
**Implementation idea:**
- Define badge rules in a Firestore config doc.
- Cloud Function checks `totalApprovedHours` on every approval and awards badges.
- Display badges on the student's profile screen.

---

## 🏫 6. School Admin Dashboard (+ Optional Sheets Export)
**What:** A separate web-only portal for school counselors/admins to view all students' hours in aggregate.
**Implementation idea:**
- Role-based access in Firestore (`role: "admin"` on user doc).
- Admin sees a table of all students with their total hours, submission count, and status.
- One-click export to Google Sheets for the counselor.
- NOTE: This is where Google Sheets integration makes sense — as an admin export tool, not an automatic sync.

---

## 🔗 7. Unified Identity (Google + Microsoft Profile Merge)
**What:** A student might sign into Google on their phone and Microsoft on their school Chromebook. Currently these would appear as two separate accounts with split hour histories.
**implementation idea:**
- After login, prompt the user to link a secondary provider to their account (e.g., "Link your Microsoft account to keep one profile").
- Firebase Auth supports linking multiple OAuth providers to a single UID natively via `linkWithCredential()`.
- Both sign-ins point to the same Firestore document, so hours are never split.
- If a conflict is detected (two existing accounts, different UIDs), provide a merge flow: pick the primary account and migrate submissions from the secondary before deleting it.

---

## 📲 8. Alternative Supervisor Contact Methods
**What:** Not every supervisor checks email promptly. Offer more ways to reach them for approval.
**Implementation ideas:**
- **SMS via Twilio:** Send a text with the verification link. Free trial is generous; $0.0079/message after. Supervisor receives: *"Emmanuel logged 3 hrs at Springfield Library. Tap to confirm: voluntracker.app/verify?token=XYZ"*
- **In-App Approval Link (WhatsApp / iMessage):** Generate a shareable link the student can manually send to their supervisor via any messaging app. The link still routes to the secure verification page.
- **Phone Call (Twilio Voice):** Robocall the supervisor — press 1 to approve, press 2 to deny. Very high response rate. Niche but powerful for older supervisors.
- Let user pick preferred contact method when entering supervisor details.

---

## ✅ 9. Supervisor Mass Approval Panel
**What:** A supervisor who manages many students (e.g., a library director, a PTA lead) should not have to click individual links one by one.
**Implementation idea:**
- When a supervisor receives their first verification email, include a footer link: *"Manage all pending requests →"*
- This links to a secure web panel authenticated by their email (magic-link login, no password needed).
- The panel shows a table: Student Name | Date | Hours | Description | [Approve] [Deny with reason]
- A "Select All → Approve" button lets them clear a batch in one click.
- The panel is stateless — each visit re-fetches all pending submissions for that supervisor's email from Firestore.

---

## 🏟️ 10. Event Host Panel (Separate Supervisor Type)
**What:** Some supervisors are not individual contacts — they are organizations running recurring events (e.g., a food bank, a city parks department). They need a dedicated interface to manage their event and all the students who volunteered at it.
**Implementation idea:**
- A new role: `eventHost` stored in Firestore with a linked `organizationId`.
- Event hosts get access to a web portal (separate from the student app) where they can:
  - Create events (name, date, location, expected hours)
  - See a live list of students who checked in (via QR code scan, see Feature #2)
  - Mass-approve all students who attended a specific event with one click
  - Add notes or letters of praise per student
- Students select an existing event from a dropdown when submitting hours at a known organization, instead of manually typing the supervisor's info every time.
- This pairs perfectly with the QR Code Event Check-In feature (#2).

