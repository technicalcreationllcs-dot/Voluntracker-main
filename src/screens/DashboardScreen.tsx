import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, SafeAreaView, Modal, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSubmissions } from '../context/SubmissionsContext';
import SupervisorModal from '../components/SupervisorModal';
import ManualEntryModal from '../components/ManualEntryModal';
import SubmissionCard from '../components/SubmissionCard';
import { Submission } from '../types';

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function calculateRoundedHours(seconds: number): number {
  const hours = seconds / 3600;
  return Math.max(1, Math.round(hours));
}

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { user, addApprovedHours } = useAuth();
  const { submissions, addSubmission } = useSubmissions();

  const [isRunning, setIsRunning] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [showSupervisorModal, setShowSupervisorModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [sessionData, setSessionData] = useState<{ seconds: number; start: Date; end: Date } | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const handleStart = () => {
    const now = new Date();
    setStartTime(now);
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setSessionSeconds(s => s + 1);
    }, 1000);
  };

  const handleStop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    const end = new Date();
    // Simulate at least 90 minutes for demo purposes if timer ran < 30s
    const secs = sessionSeconds < 30 ? 5400 : sessionSeconds;
    setSessionData({ seconds: secs, start: startTime!, end });
    setSessionSeconds(0);
    setShowSupervisorModal(true);
  };

  const handleSubmit = (supervisorData: Omit<Submission, 'id' | 'createdAt' | 'startTime' | 'endTime' | 'hours' | 'userId'>) => {
    if (!sessionData || !user) return;
    const hours = calculateRoundedHours(sessionData.seconds);
    addSubmission({
      ...supervisorData,
      userId: user.uid,
      startTime: sessionData.start,
      endTime: sessionData.end,
      hours,
      status: 'pending',
    });
    setShowSupervisorModal(false);
    setSessionData(null);
    Alert.alert('Submitted!', `${hours} hour${hours !== 1 ? 's' : ''} submitted for approval. Your supervisor will receive a verification email shortly.`);
  };

  const handleManualSubmit = (sub: Omit<Submission, 'id' | 'createdAt' | 'userId'>) => {
    if (!user) return;
    addSubmission({ ...sub, userId: user.uid, status: 'pending' });
    setShowManualModal(false);
    Alert.alert('Submitted!', `${sub.hours} hour${sub.hours !== 1 ? 's' : ''} submitted for approval.`);
  };

  const recentSubmissions = submissions.slice(0, 3);
  const totalHours = user?.totalApprovedHours ?? 0;
  const goalHours = user?.goalHours ?? 60;
  const progressPercent = Math.min((totalHours / goalHours) * 100, 100);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === '#f1f5f9' ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.greetingSmall, { color: colors.textSecondary }]}>Welcome back,</Text>
          <Text style={[styles.greetingName, { color: colors.text }]}>{user?.name ?? 'Student'}</Text>
        </View>
        <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
          <Text style={styles.avatarText}>{user?.initial ?? 'S'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hours Summary */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Total Approved Hours</Text>
          <Text style={[styles.hoursNumber, { color: colors.accent }]}>{totalHours}</Text>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
              <View style={[styles.progressFill, { width: `${progressPercent}%` as any, backgroundColor: colors.accent }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                {totalHours} / {goalHours} hrs goal
              </Text>
              <Text style={[styles.progressPercent, { color: colors.accent }]}>
                {Math.round(progressPercent)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Timer */}
        <View style={[styles.card, styles.timerCard, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Log Volunteer Time</Text>
          {isRunning && (
            <Text style={[styles.timerDisplay, { color: colors.text }]}>
              {formatTime(sessionSeconds)}
            </Text>
          )}
          {!isRunning && sessionSeconds === 0 && (
            <Text style={[styles.timerIdle, { color: colors.textSecondary }]}>
              Tap START to begin tracking
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.timerBtn,
              { backgroundColor: isRunning ? '#dc2626' : colors.accent },
            ]}
            onPress={isRunning ? handleStop : handleStart}
            activeOpacity={0.85}
          >
            <Text style={styles.timerBtnText}>{isRunning ? 'STOP' : 'START'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.manualBtn}
            onPress={() => setShowManualModal(true)}
          >
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.manualBtnText, { color: colors.textSecondary }]}>Log a past session</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Submissions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Submissions</Text>
          {recentSubmissions.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No submissions yet.</Text>
          ) : (
            recentSubmissions.map(sub => (
              <SubmissionCard key={sub.id} submission={sub} />
            ))
          )}
        </View>
      </ScrollView>

      <SupervisorModal
        visible={showSupervisorModal}
        sessionData={sessionData}
        onSubmit={handleSubmit}
        onCancel={() => { setShowSupervisorModal(false); setSessionData(null); }}
      />

      <ManualEntryModal
        visible={showManualModal}
        onSubmit={handleManualSubmit}
        onCancel={() => setShowManualModal(false)}
        userId={user?.uid ?? ''}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  greetingSmall: { fontSize: 13 },
  greetingName: { fontSize: 20, fontWeight: '700' },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  scroll: { padding: 16, gap: 16, paddingBottom: 32 },
  card: {
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  timerCard: { alignItems: 'center', gap: 8 },
  cardLabel: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  hoursNumber: { fontSize: 64, fontWeight: '800', lineHeight: 72 },
  progressContainer: { marginTop: 8, gap: 6 },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { fontSize: 13 },
  progressPercent: { fontSize: 13, fontWeight: '700' },
  timerDisplay: { fontSize: 44, fontFamily: 'monospace', fontWeight: '200', marginVertical: 4 },
  timerIdle: { fontSize: 15, marginVertical: 8 },
  timerBtn: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  timerBtnText: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: 2 },
  manualBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, padding: 8 },
  manualBtnText: { fontSize: 14 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingVertical: 20 },
});
