import { Platform, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Submission } from '../types';

function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function buildTranscriptHtml(
  name: string,
  email: string,
  totalHours: number,
  goalHours: number,
  submissions: Submission[]
): string {
  const approved = submissions.filter((s: Submission) => s.status === 'approved');
  const transcriptId = `VT-${Date.now().toString(36).toUpperCase()}`;
  const generated = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const filledRows = approved.map((s: Submission) => `
    <tr>
      <td>${formatDate(s.createdAt)}</td>
      <td>${s.description}</td>
      <td style="text-align:center; font-weight:bold;">${s.hours}</td>
      <td>${s.orgType === 'Academic' ? (s.district ?? 'School / District') : s.supervisorName}</td>
      <td>
        <strong>${s.supervisorName}</strong><br/>
        <span style="font-size:8pt; color:#555;">${s.supervisorEmail}</span><br/>
        <span style="font-size:8pt; color:#059669; font-weight:bold;">&#10004; Verified via email</span>
      </td>
    </tr>
  `).join('');

  const blankCount = Math.max(0, 8 - approved.length);
  const blankRows = Array.from({ length: blankCount }, () =>
    `<tr><td style="height:38px;"></td><td></td><td></td><td></td><td></td></tr>`
  ).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Volunteer / Community Service Record &mdash; ${name}</title>
  <style>
    @media print { body { margin: 0.5in; } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; color: #000; background: #fff; padding: 0.65in 0.75in; max-width: 8.5in; margin: 0 auto; }
    .doc-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1.5px solid #333; padding-bottom: 10px; margin-bottom: 16px; }
    .doc-header-title { font-size: 15pt; font-weight: bold; font-family: Arial, sans-serif; text-transform: uppercase; letter-spacing: 1px; }
    .doc-header-brand { text-align: right; font-family: Arial, sans-serif; font-size: 9pt; color: #555; }
    .doc-header-brand b { color: #0d9488; font-size: 10pt; }
    .name-line { margin-bottom: 5px; font-size: 11pt; }
    .name-value { display: inline-block; border-bottom: 1.5px solid #000; min-width: 240px; margin-left: 4px; font-weight: bold; padding: 0 4px; }
    .meta-line { margin-bottom: 12px; font-size: 10pt; color: #333; }
    .notice { font-size: 10pt; font-style: italic; margin-bottom: 14px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
    th { background: #d9d9d9; border: 1.5px solid #555; padding: 6px 7px; text-align: center; font-family: Arial, sans-serif; font-size: 9pt; font-weight: bold; line-height: 1.35; vertical-align: top; }
    td { border: 1.5px solid #555; padding: 5px 7px; font-size: 9.5pt; vertical-align: top; line-height: 1.4; }
    .col-date { width: 11%; } .col-task { width: 30%; } .col-hrs { width: 8%; text-align: center; } .col-org { width: 22%; } .col-sup { width: 29%; }
    .totals-row td { background: #f0f0f0; font-weight: bold; font-family: Arial, sans-serif; font-size: 10pt; border: 1.5px solid #555; }
    .total-hrs { text-align: center; font-size: 13pt; font-weight: 900; }
    .cert { margin-top: 14px; font-size: 9.5pt; line-height: 1.6; border-top: 1px solid #aaa; padding-top: 10px; }
    .sig-row { display: flex; gap: 28px; margin-top: 14px; }
    .sig-box { flex: 1; }
    .sig-filled { border-bottom: 1px solid #000; font-weight: bold; font-style: italic; color: #0d9488; min-height: 20px; margin-bottom: 2px; padding-bottom: 1px; }
    .sig-blank { border-bottom: 1px solid #000; min-height: 22px; margin-bottom: 2px; }
    .sig-label { font-size: 8pt; color: #666; font-family: Arial, sans-serif; }
    .footer { margin-top: 12px; font-size: 8pt; color: #888; font-family: Arial, sans-serif; display: flex; justify-content: space-between; border-top: 1px solid #ddd; padding-top: 8px; }
    .footer b { color: #444; }
  </style>
</head>
<body>
  <div class="doc-header">
    <div class="doc-header-title">Volunteer / Community Service Record</div>
    <div class="doc-header-brand">Powered by <b>Voluntracker</b><br/>ID: ${transcriptId}</div>
  </div>
  <div class="name-line">
    <strong>Name</strong><span class="name-value">${name}</span>
    &nbsp;&nbsp;&nbsp;
    <strong>School Email</strong><span class="name-value" style="min-width:195px; font-size:9.5pt;">${email}</span>
  </div>
  <div class="meta-line">
    <strong>Goal / Required Hours:</strong> ${goalHours} &nbsp;&nbsp;
    <strong>Total Verified:</strong> ${totalHours} hrs &nbsp;&nbsp;
    <strong>Date Issued:</strong> ${generated}
  </div>
  <div class="notice">
    It is the student's responsibility to maintain the verification of volunteer or community service hours.
    Each entry below has been electronically confirmed by the listed supervisor via Voluntracker's secure email verification system.
  </div>
  <table>
    <thead>
      <tr>
        <th class="col-date">Date</th>
        <th class="col-task">Task Performed<br/>Brief Explanation</th>
        <th class="col-hrs">Hrs.<br/>Worked</th>
        <th class="col-org">Volunteer/Community<br/>Organization</th>
        <th class="col-sup">Title/Signature of<br/>Supervisor and phone number</th>
      </tr>
    </thead>
    <tbody>
      ${filledRows}
      ${blankRows}
      <tr class="totals-row">
        <td colspan="2" style="text-align:right; padding-right:10px;">TOTAL HOURS:</td>
        <td class="total-hrs">${totalHours}</td>
        <td colspan="2" style="font-size:9pt; color:#444;">${approved.length} session${approved.length !== 1 ? 's' : ''} verified by Voluntracker</td>
      </tr>
    </tbody>
  </table>
  <div class="cert">
    I, <strong>${name}</strong>, certify that the above volunteer/community service hours are accurate and have been confirmed by each
    listed supervisor through the Voluntracker platform. To verify this document, visit <strong>voluntracker.app/verify</strong> and
    enter Transcript ID <strong>${transcriptId}</strong>.
    <div class="sig-row">
      <div class="sig-box">
        <div class="sig-filled">${name}</div>
        <div class="sig-label">Student Signature (Digital) &mdash; ${email}</div>
      </div>
      <div class="sig-box">
        <div class="sig-blank"></div>
        <div class="sig-label">Counselor / Reviewer Signature</div>
      </div>
      <div class="sig-box">
        <div class="sig-blank"></div>
        <div class="sig-label">Date Reviewed</div>
      </div>
    </div>
  </div>
  <div class="footer">
    <div><b>Verify:</b> voluntracker.app/verify &middot; ID: ${transcriptId} &middot; Generated ${generated}</div>
    <div>Voluntracker v1.0.0</div>
  </div>
</body>
</html>`;
}

export async function previewTranscript(html: string) {
  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); }
  }
}

export async function downloadTranscript(html: string, name: string) {
  if (Platform.OS === 'web') {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Voluntracker_${name.replace(' ', '_')}_Transcript.html`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: '.pdf' });
    }
  }
}

export async function shareTranscript(html: string, name: string, totalHours: number) {
  if (Platform.OS === 'web') {
    if ((navigator as any).share) {
      await (navigator as any).share({ title: 'My Volunteer Transcript', text: `${name} — ${totalHours} verified hrs` });
    } else {
      Alert.alert('Share', 'Use Download instead — then share that file.');
    }
  } else {
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Volunteer Transcript' });
    }
  }
}

export async function printTranscript(html: string) {
  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.print(); }
  } else {
    await Print.printAsync({ html });
  }
}
