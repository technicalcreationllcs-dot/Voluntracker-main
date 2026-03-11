import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  SafeAreaView, StatusBar, Alert, Platform, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSubmissions } from '../context/SubmissionsContext';
import { Submission } from '../types';

function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── PDF TEMPLATE ─────────────────────────────────────────────────────────────
// Matches the classic paper volunteer tracking sheet (Name line, table, sig)
function buildHtml(
  name: string,
  email: string,
  totalHours: number,
  goalHours: number,
  submissions: Submission[]
): string {
  const approved = submissions.filter((s: Submission) => s.status === 'approved');
  const transcriptId = `VT-${Date.now().toString(36).toUpperCase()}`;
  const generated = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // Pre-filled rows for each approved session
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

  // Pad to at least 8 rows so it looks like a real form
  const blankCount = Math.max(0, 8 - approved.length);
  const blankRows = Array.from({ length: blankCount }, () => `
    <tr>
      <td style="height:38px;"></td>
      <td></td><td></td><td></td><td></td>
    </tr>
  `).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Volunteer / Community Service Record &mdash; ${name}</title>
  <style>
    @media print { body { margin: 0.5in; } .no-print { display:none; } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      color: #000;
      background: #fff;
      padding: 0.65in 0.75in;
      max-width: 8.5in;
      margin: 0 auto;
    }
    /* Header */
    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 1.5px solid #333;
      padding-bottom: 10px;
      margin-bottom: 16px;
    }
    .doc-header-title {
      font-size: 15pt;
      font-weight: bold;
      font-family: Arial, sans-serif;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .doc-header-brand {
      text-align: right;
      font-family: Arial, sans-serif;
      font-size: 9pt;
      color: #555;
    }
    .doc-header-brand b { color: #0d9488; font-size: 10pt; }
    /* Name fields */
    .name-line { margin-bottom: 5px; font-size: 11pt; }
    .name-value {
      display: inline-block;
      border-bottom: 1.5px solid #000;
      min-width: 240px;
      margin-left: 4px;
      font-weight: bold;
      padding: 0 4px;
    }
    .meta-line { margin-bottom: 12px; font-size: 10pt; color: #333; }
    /* Notice */
    .notice {
      font-size: 10pt;
      font-style: italic;
      margin-bottom: 14px;
      line-height: 1.5;
    }
    /* Table */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    th {
      background: #d9d9d9;
      border: 1.5px solid #555;
      padding: 6px 7px;
      text-align: center;
      font-family: Arial, sans-serif;
      font-size: 9pt;
      font-weight: bold;
      line-height: 1.35;
      vertical-align: top;
    }
    td {
      border: 1.5px solid #555;
      padding: 5px 7px;
      font-size: 9.5pt;
      vertical-align: top;
      line-height: 1.4;
    }
    .col-date { width: 11%; }
    .col-task { width: 30%; }
    .col-hrs  { width: 8%; text-align: center; }
    .col-org  { width: 22%; }
    .col-sup  { width: 29%; }
    /* Totals row */
    .totals-row td {
      background: #f0f0f0;
      font-weight: bold;
      font-family: Arial, sans-serif;
      font-size: 10pt;
      border: 1.5px solid #555;
    }
    .total-hrs {
      text-align: center;
      font-size: 13pt;
      font-weight: 900;
    }
    /* Certification */
    .cert {
      margin-top: 14px;
      font-size: 9.5pt;
      line-height: 1.6;
      border-top: 1px solid #aaa;
      padding-top: 10px;
    }
    .sig-row { display: flex; gap: 28px; margin-top: 14px; }
    .sig-box { flex: 1; }
    .sig-filled {
      border-bottom: 1px solid #000;
      font-weight: bold;
      font-style: italic;
      color: #0d9488;
      min-height: 20px;
      margin-bottom: 2px;
      padding-bottom: 1px;
    }
    .sig-blank { border-bottom: 1px solid #000; min-height: 22px; margin-bottom: 2px; }
    .sig-label { font-size: 8pt; color: #666; font-family: Arial, sans-serif; }
    /* Footer */
    .footer {
      margin-top: 12px;
      font-size: 8pt;
      color: #888;
      font-family: Arial, sans-serif;
      display: flex;
      justify-content: space-between;
      border-top: 1px solid #ddd;
      padding-top: 8px;
    }
    .footer b { color: #444; }
  </style>
</head>
<body>

  <!-- HEADER -->
  <div class="doc-header">
    <div class="doc-header-title">Volunteer / Community Service Record</div>
    <div class="doc-header-brand">
      Powered by <b>Voluntracker</b><br/>
      ID: ${transcriptId}
    </div>
  </div>

  <!-- NAME / INFO -->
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

  <!-- NOTICE -->
  <div class="notice">
    It is the student's responsibility to maintain the verification of volunteer or community service hours.
    Each entry below has been electronically confirmed by the listed supervisor via Voluntracker's secure
    email verification system.
  </div>

  <!-- TABLE -->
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
        <td colspan="2" style="font-size:9pt; color:#444;">
          ${approved.length} session${approved.length !== 1 ? 's' : ''} verified by Voluntracker
        </td>
      </tr>
    </tbody>
  </table>

  <!-- CERTIFICATION -->
  <div class="cert">
    I, <strong>${name}</strong>, certify that the above volunteer/community service hours are accurate and have
    been confirmed by each listed supervisor through the Voluntracker platform. This document was digitally
    generated &mdash; to verify its authenticity, visit <strong>voluntracker.app/verify</strong> and enter
    Transcript ID <strong>${transcriptId}</strong>.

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

  <!-- FOOTER -->
  <div class="footer">
    <div><b>Verify:</b> voluntracker.app/verify &middot; ID: ${transcriptId} &middot; Generated ${generated}</div>
    <div>Voluntracker v1.0.0</div>
  </div>

</body>
</html>`;
}

// ── SCREEN ────────────────────────────────────────────────────────────────────
export default function TranscriptScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { submissions } = useSubmissions();
  const [generating, setGenerating] = useState(false);
  const [showExportSheet, setShowExportSheet] = useState(false);

  const approved = submissions.filter((s: Submission) => s.status === 'approved');
  const totalHours = approved.reduce((sum: number, s: Submission) => sum + s.hours, 0);
  const goalHours = user?.goalHours ?? 60;

  const getHtml = () => buildHtml(user?.name ?? 'Student', user?.email ?? '', totalHours, goalHours, submissions);

  // Open document preview as a new tab/window (shows the real form)
  const handlePreview = () => {
    if (Platform.OS === 'web') {
      const win = window.open('', '_blank');
      if (win) { win.document.write(getHtml()); win.document.close(); }
    } else {
      setShowExportSheet(true); // On native, jump straight to export options
    }
  };

  // Download — PDF on native, HTML file on web
  const handleDownload = async () => {
    setGenerating(true);
    setShowExportSheet(false);
    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([getHtml()], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Voluntracker_${(user?.name ?? 'Student').replace(' ', '_')}_Transcript.html`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const { uri } = await Print.printToFileAsync({ html: getHtml(), base64: false });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: '.pdf' });
        }
      }
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Download failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleShare = async () => {
    setShowExportSheet(false);
    setGenerating(true);
    try {
      if (Platform.OS === 'web') {
        if ((navigator as any).share) {
          await (navigator as any).share({ title: 'My Volunteer Transcript', text: `${user?.name} — ${totalHours} verified hrs` });
        } else {
          Alert.alert('Share', 'Use Download instead — then share that file.');
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html: getHtml(), base64: false });
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Volunteer Transcript' });
      }
    } catch (_) {
      // user cancelled
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = async () => {
    setShowExportSheet(false);
    setGenerating(true);
    try {
      if (Platform.OS === 'web') {
        const win = window.open('', '_blank');
        if (win) { win.document.write(getHtml()); win.document.close(); win.print(); }
      } else {
        await Print.printAsync({ html: getHtml() });
      }
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Print failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleGoogleDrive = () => {
    setShowExportSheet(false);
    Alert.alert(
      'Google Drive',
      'Firebase integration will auto-upload to your school Google Drive.\n\nFor now: Download → upload at drive.google.com.',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === '#f1f5f9' ? 'light-content' : 'dark-content'} />
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Transcript</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary card */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.cardHeader, { borderBottomColor: colors.accent }]}>
            <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
              <Text style={styles.logoText}>V</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.accent }]}>Voluntracker</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>Volunteer / Community Service Record</Text>
            </View>
          </View>

          {/* Student info */}
          <View style={[styles.infoRow, { backgroundColor: colors.background, borderRadius: 10 }]}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Name</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{user?.name}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Email</Text>
              <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>{user?.email}</Text>
            </View>
          </View>

          {/* Hours */}
          <View style={[styles.hoursBanner, { backgroundColor: colors.accent }]}>
            <View>
              <Text style={styles.hoursNum}>{totalHours}</Text>
              <Text style={styles.hoursLabel}>Verified Volunteer Hours</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={styles.hoursRight}>{approved.length} sessions</Text>
              <Text style={styles.hoursRight}>{totalHours} / {goalHours} hr goal</Text>
            </View>
          </View>

          {/* Sessions list */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Approved Sessions</Text>
          {approved.length === 0 ? (
            <Text style={[styles.empty, { color: colors.textSecondary }]}>No approved sessions yet.</Text>
          ) : (
            approved.slice(0, 5).map((s: Submission) => (
              <View key={s.id} style={[styles.sessionRow, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={[styles.sessionDesc, { color: colors.text }]} numberOfLines={1}>{s.description}</Text>
                  <Text style={[styles.sessionMeta, { color: colors.textSecondary }]}>
                    {formatDate(s.createdAt)} · {s.supervisorName}
                  </Text>
                </View>
                <Text style={[styles.sessionHrs, { color: colors.accent }]}>{s.hours}h</Text>
              </View>
            ))
          )}
          {approved.length > 5 && (
            <Text style={[styles.more, { color: colors.textSecondary }]}>+ {approved.length - 5} more in full document</Text>
          )}

          {/* Format note */}
          <View style={[styles.noteRow, { backgroundColor: colors.background, borderRadius: 10 }]}>
            <Ionicons name="document-text-outline" size={22} color={colors.accent} />
            <Text style={[styles.noteText, { color: colors.textSecondary }]}>
              Exported as a pre-filled printable tracking sheet with Date, Task, Hrs, Organization, and Supervisor — matching the standard paper form.
            </Text>
          </View>
        </View>

        {/* Preview button */}
        <TouchableOpacity
          style={[styles.previewBtn, { backgroundColor: colors.accentLight, borderColor: colors.accent }]}
          onPress={handlePreview}
          activeOpacity={0.85}
        >
          <Ionicons name="eye-outline" size={22} color={colors.accent} />
          <Text style={[styles.previewBtnText, { color: colors.accent }]}>Open Document Preview</Text>
          <Ionicons name="open-outline" size={16} color={colors.accent} />
        </TouchableOpacity>

        {/* Export button */}
        <TouchableOpacity
          style={[styles.exportBtn, { backgroundColor: colors.accent }]}
          onPress={() => {
            if (approved.length === 0) {
              Alert.alert('No Approved Hours', 'You need at least one approved session to export.');
              return;
            }
            setShowExportSheet(true);
          }}
          disabled={generating}
          activeOpacity={0.85}
        >
          <Ionicons name="share-outline" size={22} color="#fff" />
          <Text style={styles.exportBtnText}>{generating ? 'Processing…' : 'Export / Share'}</Text>
        </TouchableOpacity>

        <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>
          Only supervisor-approved hours appear on the document. Pending and rejected sessions are excluded.
        </Text>
      </ScrollView>

      {/* ── EXPORT ACTION SHEET ── */}
      <Modal visible={showExportSheet} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowExportSheet(false)}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>Export Transcript</Text>
            <Text style={[styles.sheetSub, { color: colors.textSecondary }]}>
              {totalHours} verified hours · {approved.length} sessions
            </Text>
            <View style={styles.exportGrid}>
              <TouchableOpacity style={[styles.exportOption, { backgroundColor: colors.background }]} onPress={handleDownload}>
                <View style={[styles.exportIcon, { backgroundColor: '#dbeafe' }]}>
                  <Ionicons name="download-outline" size={26} color="#2563eb" />
                </View>
                <Text style={[styles.exportLabel, { color: colors.text }]}>Download</Text>
                <Text style={[styles.exportSub, { color: colors.textSecondary }]}>Save to device</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.exportOption, { backgroundColor: colors.background }]} onPress={handleShare}>
                <View style={[styles.exportIcon, { backgroundColor: '#dcfce7' }]}>
                  <Ionicons name="share-social-outline" size={26} color="#16a34a" />
                </View>
                <Text style={[styles.exportLabel, { color: colors.text }]}>Share</Text>
                <Text style={[styles.exportSub, { color: colors.textSecondary }]}>Email, Messages…</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.exportOption, { backgroundColor: colors.background }]} onPress={handleGoogleDrive}>
                <View style={[styles.exportIcon, { backgroundColor: '#fef9c3' }]}>
                  <Ionicons name="cloud-upload-outline" size={26} color="#ca8a04" />
                </View>
                <Text style={[styles.exportLabel, { color: colors.text }]}>Google Drive</Text>
                <Text style={[styles.exportSub, { color: colors.textSecondary }]}>Upload to Drive</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.exportOption, { backgroundColor: colors.background }]} onPress={handlePrint}>
                <View style={[styles.exportIcon, { backgroundColor: '#fce7f3' }]}>
                  <Ionicons name="print-outline" size={26} color="#db2777" />
                </View>
                <Text style={[styles.exportLabel, { color: colors.text }]}>Print</Text>
                <Text style={[styles.exportSub, { color: colors.textSecondary }]}>Print directly</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => setShowExportSheet(false)}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 22, fontWeight: '700' },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  card: { borderRadius: 20, padding: 20, gap: 14, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 3, paddingBottom: 14 },
  logoBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 20 },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 1 },
  infoRow: { flexDirection: 'row', padding: 12, gap: 16 },
  infoItem: { flex: 1, gap: 2 },
  infoLabel: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 13, fontWeight: '600' },
  hoursBanner: { borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hoursNum: { fontSize: 40, fontWeight: '800', color: '#fff' },
  hoursLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  hoursRight: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  empty: { fontSize: 14, textAlign: 'center', paddingVertical: 10 },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1 },
  sessionDesc: { fontSize: 13, fontWeight: '600' },
  sessionMeta: { fontSize: 11 },
  sessionHrs: { fontSize: 15, fontWeight: '800' },
  more: { fontSize: 12, textAlign: 'center', marginTop: 2 },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12 },
  noteText: { flex: 1, fontSize: 11, lineHeight: 17 },
  previewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: 15, borderRadius: 16, borderWidth: 1.5,
  },
  previewBtnText: { fontSize: 15, fontWeight: '700', flex: 1, textAlign: 'center' },
  exportBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, padding: 16, borderRadius: 16 },
  exportBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  disclaimer: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 12, gap: 10 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 8 },
  sheetTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  sheetSub: { fontSize: 13, textAlign: 'center' },
  exportGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  exportOption: { width: '47%', borderRadius: 16, padding: 14, gap: 6, alignItems: 'center' },
  exportIcon: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  exportLabel: { fontSize: 13, fontWeight: '700' },
  exportSub: { fontSize: 10 },
  cancelBtn: { borderWidth: 1.5, borderRadius: 14, padding: 13, alignItems: 'center', marginTop: 2 },
  cancelText: { fontWeight: '600', fontSize: 14 },
});
