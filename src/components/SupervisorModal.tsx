import React, { useState } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Submission, OrgType } from '../types';

interface Props {
  visible: boolean;
  sessionData: { seconds: number; start: Date; end: Date } | null;
  onSubmit: (data: Omit<Submission, 'id' | 'createdAt' | 'startTime' | 'endTime' | 'hours' | 'userId'>) => void;
  onCancel: () => void;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function calcHours(seconds: number): number {
  return Math.max(1, Math.round(seconds / 3600));
}

export default function SupervisorModal({ visible, sessionData, onSubmit, onCancel }: Props) {
  const { colors } = useTheme();
  const [description, setDescription] = useState('');
  const [orgType, setOrgType] = useState<OrgType | null>(null);
  const [district, setDistrict] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [supervisorEmail, setSupervisorEmail] = useState('');
  const [contactSearch, setContactSearch] = useState('');

  const reset = () => {
    setDescription(''); setOrgType(null); setDistrict('');
    setSupervisorName(''); setSupervisorEmail(''); setContactSearch('');
  };

  const handleCancel = () => { reset(); onCancel(); };

  const handleSubmit = () => {
    if (!description.trim()) return alert('Please enter a description.');
    if (!orgType) return alert('Please select an organization type.');
    const name = orgType === 'Academic' ? contactSearch : supervisorName;
    if (!name.trim()) return alert('Please enter the supervisor name or contact.');
    if (!supervisorEmail.trim() || !supervisorEmail.includes('@')) return alert('Please enter a valid supervisor email.');

    onSubmit({
      supervisorName: name,
      supervisorEmail: supervisorEmail.trim().toLowerCase(),
      description: description.trim(),
      orgType,
      district: orgType === 'Academic' ? district : undefined,
      status: 'pending',
    });
    reset();
  };

  // Auto-fill demo
  const handleContactSearch = (val: string) => {
    setContactSearch(val);
    if (val.toLowerCase().includes('davis')) {
      setSupervisorEmail('davis@school.edu');
    } else if (val.toLowerCase().includes('thompson')) {
      setSupervisorEmail('thompson@school.edu');
    }
  };

  const hours = sessionData ? calcHours(sessionData.seconds) : 0;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>Session Complete</Text>
              <View style={[styles.summaryRow, { backgroundColor: colors.accentLight, borderRadius: 12 }]}>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: colors.accent }]}>
                    {sessionData ? formatTime(sessionData.seconds) : '--'}
                  </Text>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Time logged</Text>
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: colors.accent + '44' }]} />
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: colors.accent }]}>{hours}</Text>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Hours applied</Text>
                </View>
              </View>

              {/* Description */}
              <Text style={[styles.label, { color: colors.text }]}>What did you do?</Text>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                placeholder="Describe your volunteer activity..."
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
              />

              {/* Org Type */}
              <Text style={[styles.label, { color: colors.text }]}>Organization Type</Text>
              <View style={styles.orgRow}>
                {(['Academic', 'Regular'] as OrgType[]).map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.orgBtn,
                      { borderColor: orgType === type ? colors.accent : colors.border },
                      orgType === type && { backgroundColor: colors.accentLight },
                    ]}
                    onPress={() => setOrgType(type)}
                  >
                    <Text style={[styles.orgBtnText, { color: orgType === type ? colors.accent : colors.textSecondary }]}>
                      {type === 'Academic' ? '🏫 Academic / School' : '🏢 Regular / Other'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Academic Fields */}
              {orgType === 'Academic' && (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>School District</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="e.g. Springfield ISD"
                    placeholderTextColor={colors.textSecondary}
                    value={district}
                    onChangeText={setDistrict}
                  />
                  <Text style={[styles.label, { color: colors.text }]}>Search Contact</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="Type supervisor name (auto-fills email)"
                    placeholderTextColor={colors.textSecondary}
                    value={contactSearch}
                    onChangeText={handleContactSearch}
                  />
                  <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                    Try typing "Davis" or "Thompson" to see auto-fill
                  </Text>
                </>
              )}

              {/* Regular Fields */}
              {orgType === 'Regular' && (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>Supervisor Name</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="Jane Doe"
                    placeholderTextColor={colors.textSecondary}
                    value={supervisorName}
                    onChangeText={setSupervisorName}
                  />
                </>
              )}

              {/* Email */}
              {orgType && (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>Supervisor Email</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="supervisor@example.com"
                    placeholderTextColor={colors.textSecondary}
                    value={supervisorEmail}
                    onChangeText={setSupervisorEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                    A secure verification link will be sent to this address
                  </Text>
                </>
              )}

              <View style={styles.actions}>
                <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={handleCancel}>
                  <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.accent }]} onPress={handleSubmit}>
                  <Text style={styles.submitBtnText}>Submit for Approval</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingTop: 12,
    maxHeight: '92%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 16 },
  summaryRow: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: { alignItems: 'center', gap: 4 },
  summaryValue: { fontSize: 24, fontWeight: '800' },
  summaryLabel: { fontSize: 12 },
  summaryDivider: { width: 1, height: 40 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 15,
  },
  textarea: { minHeight: 80, textAlignVertical: 'top' },
  orgRow: { gap: 8 },
  orgBtn: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  orgBtnText: { fontSize: 15, fontWeight: '600' },
  helperText: { fontSize: 12, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 8 },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  cancelBtnText: { fontWeight: '600', fontSize: 15 },
  submitBtn: {
    flex: 2,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
