import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Submission } from '../types';

interface Props {
  submission: Submission;
  expanded?: boolean;
}

function formatDate(d: Date): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function SubmissionCard({ submission, expanded = false }: Props) {
  const { colors } = useTheme();
  const s = submission;

  const statusStyle = {
    pending: { bg: colors.statusPendingBg, text: colors.statusPendingText, icon: '⏳' },
    approved: { bg: colors.statusApprovedBg, text: colors.statusApprovedText, icon: '✅' },
    rejected: { bg: colors.statusRejectedBg, text: colors.statusRejectedText, icon: '❌' },
  }[s.status];

  return (
    <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Text style={[styles.description, { color: colors.text }]} numberOfLines={expanded ? undefined : 2}>
            {s.description}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {formatDate(s.createdAt)} • {s.hours} hr{s.hours !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.badgeText, { color: statusStyle.text }]}>
            {statusStyle.icon} {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
          </Text>
        </View>
      </View>

      {expanded && (
        <View style={[styles.details, { borderTopColor: colors.border }]}>
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            <Text style={{ fontWeight: '600' }}>Supervisor: </Text>{s.supervisorName}
          </Text>
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            <Text style={{ fontWeight: '600' }}>Org: </Text>{s.orgType === 'Academic' ? `${s.district ?? 'School'} (Academic)` : `${s.supervisorName} (Regular)`}
          </Text>
          {s.rejectionReason && (
            <Text style={[styles.rejectionReason, { color: colors.statusRejectedText }]}>
              Reason: {s.rejectionReason}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    gap: 8,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  left: { flex: 1, gap: 4 },
  description: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 13 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  details: { borderTopWidth: 1, paddingTop: 10, gap: 4 },
  detailText: { fontSize: 13, lineHeight: 18 },
  rejectionReason: { fontSize: 13, fontStyle: 'italic', marginTop: 4 },
});
