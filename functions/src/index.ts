import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { Resend } from 'resend';

admin.initializeApp();
const db = admin.firestore();

// ─────────────────────────────────────────────────────────────────
// ENVIRONMENT CONFIG (set via Firebase CLI):
//   firebase functions:config:set resend.api_key="re_xxxx"
//   firebase functions:config:set app.base_url="https://voluntracker.web.app"
// ─────────────────────────────────────────────────────────────────
const RESEND_KEY  = functions.config().resend?.api_key  ?? '';
const BASE_URL    = functions.config().app?.base_url    ?? 'https://voluntracker.web.app';

// ── 1. On new submission → email the supervisor ──────────────────
export const onSubmissionCreated = functions.firestore
  .document('users/{userId}/submissions/{submissionId}')
  .onCreate(async (snap, context) => {
    const { userId, submissionId } = context.params;
    const data = snap.data();

    if (!data || !data.supervisorEmail) return;

    // Generate a secure single-use verification token
    const token = admin.firestore().collection('_tokens').doc().id; // random Firestore ID
    const expiresAt = Date.now() + 1000 * 60 * 60 * 72; // 72-hour expiry

    // Store the token mapped to this submission
    await db.collection('verificationTokens').doc(token).set({
      userId, submissionId,
      action: 'approve',
      expiresAt,
      used: false,
    });

    const approveUrl = `${BASE_URL}/verify?token=${token}&action=approve`;
    const rejectUrl  = `${BASE_URL}/verify?token=${token}&action=reject`;

    const resend = new Resend(RESEND_KEY);
    await resend.emails.send({
      from:    'Voluntracker <noreply@voluntracker.app>',
      to:      data.supervisorEmail,
      subject: `[Action Required] Verify Volunteer Hours for ${data.studentName ?? 'a student'}`,
      html: `
        <div style="font-family:Arial,sans-serif; max-width:560px; margin:0 auto; color:#111;">
          <h2 style="color:#0d9488;">Volunteer Hour Verification Request</h2>
          <p>Hello ${data.supervisorName ?? 'Supervisor'},</p>
          <p>A student has logged <strong>${data.hours} volunteer hours</strong> under your supervision for the following activity:</p>
          <blockquote style="border-left:4px solid #0d9488; padding:8px 16px; background:#f0fdf4; margin:16px 0;">
            ${data.description}
          </blockquote>
          <p>Please confirm whether this is accurate:</p>
          <div style="display:flex; gap:12px; margin:24px 0;">
            <a href="${approveUrl}" style="background:#0d9488;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">
              ✅ Approve Hours
            </a>
            &nbsp;&nbsp;
            <a href="${rejectUrl}" style="background:#dc2626;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">
              ❌ Reject
            </a>
          </div>
          <p style="font-size:12px;color:#888;">
            This link expires in 72 hours. If you did not supervise this student, you can safely ignore this email.
            <br/>Powered by <strong>Voluntracker</strong> — voluntracker.app
          </p>
        </div>
      `,
    });

    console.log(`[onSubmissionCreated] Email sent to ${data.supervisorEmail} for submission ${submissionId}`);
  });


// ── 2. Supervisor clicks Approve/Reject link → update Firestore ──
export const supervisorVerify = functions.https.onRequest(async (req, res) => {
  const { token, action } = req.query as { token?: string; action?: string };

  if (!token || !['approve', 'reject'].includes(action ?? '')) {
    res.status(400).send('Invalid request.');
    return;
  }

  const tokenRef  = db.collection('verificationTokens').doc(token);
  const tokenSnap = await tokenRef.get();

  if (!tokenSnap.exists) {
    res.redirect(`${BASE_URL}/verify-result?status=invalid`);
    return;
  }

  const tokenData = tokenSnap.data()!;

  // Security checks
  if (tokenData.used) {
    res.redirect(`${BASE_URL}/verify-result?status=already_used`);
    return;
  }
  if (tokenData.expiresAt < Date.now()) {
    res.redirect(`${BASE_URL}/verify-result?status=expired`);
    return;
  }

  // Update submission status (admin SDK bypasses Firestore rules — this is correct)
  const submissionRef = db
    .collection('users').doc(tokenData.userId)
    .collection('submissions').doc(tokenData.submissionId);

  const newStatus = action === 'approve' ? 'approved' : 'rejected';
  await submissionRef.update({ status: newStatus });

  // Mark token as used (prevent replay attacks)
  await tokenRef.update({ used: true, usedAt: Date.now(), action });

  console.log(`[supervisorVerify] Submission ${tokenData.submissionId} → ${newStatus}`);

  res.redirect(`${BASE_URL}/verify-result?status=${newStatus}`);
});
