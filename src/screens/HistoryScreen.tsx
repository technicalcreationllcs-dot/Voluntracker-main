import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  SafeAreaView, StatusBar, Modal, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSubmissions } from '../context/SubmissionsContext';
import SubmissionCard from '../components/SubmissionCard';
import { Submission, SubmissionStatus } from '../types';
import {
  buildTranscriptHtml,
  previewTranscript,
  downloadTranscript,
  shareTranscript,
  printTranscript,
} from '../utils/transcript';

const FILTERS: { label: string; value: SubmissionStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
];

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { submissions } = useSubmissions();
  const [filter, setFilter] = useState<SubmissionStatus | 'all'>('all');
  const [showExportSheet, setShowExportSheet] = useState(false);
  const [generating, setGenerating] = useState(false);

  const filtered = filter === 'all'
    ? submissions
    : submissions.filter((s: Submission) => s.status === filter);

  const approved = submissions.filter((s: Submission) => s.status === 'approved');
  const totalApproved = approved.reduce((a: number, s: Submission) => a + s.hours, 0);
  const totalPending = submissions.filter((s: Submission) => s.status === 'pending').reduce((a: number, s: Submission) => a + s.hours, 0);
  const goalHours = user?.goalHours ?? 60;

  const getHtml = () => buildTranscriptHtml(user?.name ?? 'Student', user?.email ?? '', totalApproved, goalHours, submissions);

  const handleExport = () => {
    if (approved.length === 0) {
      Alert.alert('No Approved Hours', 'You need at least one approved session to export a transcript.');
      return;
    }
    setShowExportSheet(true);
  };

  const wrap = (fn: () => Promise<void>) => async () => {
    setShowExportSheet(false);
    setGenerating(true);
    try { await fn(); } catch (e: any) { if (e?.message) Alert.alert('Error', e.message); }
    finally { setGenerating(false); }
  };

  const handlePreview  = wrap(() => previewTranscript(getHtml()));
  const handleDownload = wrap(() => downloadTranscript(getHtml(), user?.name ?? 'Student'));
  const handleShare    = wrap(() => shareTranscript(getHtml(), user?.name ?? 'Student', totalApproved));
  const handlePrint    = wrap(() => printTranscript(getHtml()));
  const handleDrive    = () => {
    setShowExportSheet(false);
    Alert.alert('Google Drive', 'Firebase integration will auto-upload to your school Google Drive.\n\nFor now: Download → upload at drive.google.com.', [{ text: 'OK' }]);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === '#f1f5f9' ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Submission History
        </Text>
        {/* Export button */}
        <TouchableOpacity
          style={[styles.exportHeaderBtn, { backgroundColor: colors.accentLight }]}
          onPress={handleExport}
          disabled={generating}
          activeOpacity={0.8}
        >
          <Ionicons name={generating ? 'hourglass-outline' : 'share-outline'} size={16} color={colors.accent} />
          <Text style={[styles.exportHeaderBtnText, { color: colors.accent }]}>
            {generating ? 'Generating…' : 'Export'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      <View style={[styles.statsBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.accent }]}>{totalApproved}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Approved hrs</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#d97706' }]}>{totalPending}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pending hrs</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{submissions.length}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total sessions</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[
              styles.filterTab,
              filter === f.value && [styles.filterTabActive, { backgroundColor: colors.accentLight }],
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[
              styles.filterTabText,
              { color: filter === f.value ? colors.accent : colors.textSecondary },
            ]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <SubmissionCard submission={item} expanded />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No submissions</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {filter === 'all' ? 'Start logging hours from the Home tab.' : `No ${filter} submissions yet.`}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* ── EXPORT ACTION SHEET ── */}
      <Modal visible={showExportSheet} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowExportSheet(false)}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>Export Transcript</Text>
            <Text style={[styles.sheetSub, { color: colors.textSecondary }]}>
              {totalApproved} verified hours · {approved.length} approved sessions
            </Text>

            {/* Preview row — full width */}
            <TouchableOpacity
              style={[styles.previewRow, { backgroundColor: colors.background, borderColor: colors.accent }]}
              onPress={handlePreview}
            >
              <Ionicons name="eye-outline" size={20} color={colors.accent} />
              <Text style={[styles.previewRowText, { color: colors.accent }]}>Open Document Preview</Text>
              <Ionicons name="open-outline" size={16} color={colors.accent} />
            </TouchableOpacity>

            {/* 2x2 export grid */}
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

              <TouchableOpacity style={[styles.exportOption, { backgroundColor: colors.background }]} onPress={handleDrive}>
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

            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.border }]}
              onPress={() => setShowExportSheet(false)}
            >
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
  header: {
    paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  exportHeaderBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  exportHeaderBtnText: { fontSize: 14, fontWeight: '700' },
  statsBar: { flexDirection: 'row', paddingVertical: 16, borderBottomWidth: 1 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1 },
  filterContainer: {
    flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12,
    gap: 8, borderBottomWidth: 1,
  },
  filterTab: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  filterTabActive: { borderRadius: 10 },
  filterTabText: { fontSize: 13, fontWeight: '600' },
  listContent: { padding: 16, gap: 10, paddingBottom: 32 },
  emptyContainer: { flex: 1, alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  // Export sheet
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 12, gap: 10 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 8 },
  sheetTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  sheetSub: { fontSize: 13, textAlign: 'center' },
  previewRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, borderRadius: 14, borderWidth: 1.5,
  },
  previewRowText: { flex: 1, fontWeight: '700', fontSize: 14 },
  exportGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  exportOption: { width: '47%', borderRadius: 16, padding: 14, gap: 6, alignItems: 'center' },
  exportIcon: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  exportLabel: { fontSize: 13, fontWeight: '700' },
  exportSub: { fontSize: 10 },
  cancelBtn: { borderWidth: 1.5, borderRadius: 14, padding: 13, alignItems: 'center', marginTop: 2 },
  cancelText: { fontWeight: '600', fontSize: 14 },
});
