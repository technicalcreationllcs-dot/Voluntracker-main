import React, { useState } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Submission, OrgType } from '../types';

interface Props {
  visible: boolean;
  userId: string;
  onSubmit: (data: Omit<Submission, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function ManualEntryModal({ visible, userId, onSubmit, onCancel }: Props) {
  const { colors } = useTheme();
  const [description, setDescription] = useState('');
  const [orgType, setOrgType] = useState<OrgType | null>(null);
  const [supervisorName, setSupervisorName] = useState('');
  const [supervisorEmail, setSupervisorEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [date, setDate] = useState('');
  const [startH, setStartH] = useState('');
  const [endH, setEndH] = useState('');

  const reset = () => {
    setDescription(''); setOrgType(null); setSupervisorName('');
    setSupervisorEmail(''); setDistrict(''); setDate(''); setStartH(''); setEndH('');
  };

  const handleCancel = () => { reset(); onCancel(); };

  const handleSubmit = () => {
    if (!description.trim()) return alert('Please enter a description.');
    if (!orgType) return alert('Please select an organization type.');
    if (!supervisorName.trim()) return alert('Please enter supervisor name.');
    if (!supervisorEmail.includes('@')) return alert('Please enter a valid email.');

    const start = parseFloat(startH);
    const end = parseFloat(endH);
    if (isNaN(start) || isNaN(end) || end <= start) return alert('Please enter valid start/end hours (24-hour format, e.g. 9, 13).');

    const rawHours = end - start;
    const hours = Math.max(1, Math.round(rawHours));

    const d = date ? new Date(date) : new Date();
    const startTime = new Date(d);
    startTime.setHours(start, 0, 0, 0);
    const endTime = new Date(d);
    endTime.setHours(end, 0, 0, 0);

    onSubmit({
      userId,
      startTime,
      endTime,
      hours,
      description: description.trim(),
      supervisorName: supervisorName.trim(),
      supervisorEmail: supervisorEmail.trim().toLowerCase(),
      orgType,
      district: orgType === 'Academic' ? district : undefined,
      status: 'pending',
    });
    reset();
  };

  const rawHours = parseFloat(endH) - parseFloat(startH);
  const previewHours = !isNaN(rawHours) && rawHours > 0 ? Math.max(1, Math.round(rawHours)) : null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.title, { color: colors.text }]}>Log Past Session</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Forgot to start the timer? Manually enter your session details.
              </Text>

              <Text style={[styles.label, { color: colors.text }]}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                placeholder={new Date().toISOString().split('T')[0]}
                placeholderTextColor={colors.textSecondary}
                value={date}
                onChangeText={setDate}
              />

              <View style={styles.timeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: colors.text }]}>Start (24h)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="9"
                    placeholderTextColor={colors.textSecondary}
                    value={startH}
                    onChangeText={setStartH}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: colors.text }]}>End (24h)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                    placeholder="13"
                    placeholderTextColor={colors.textSecondary}
                    value={endH}
                    onChangeText={setEndH}
                    keyboardType="decimal-pad"
                  />
                </View>
                {previewHours && (
                  <View style={[styles.hoursPreview, { backgroundColor: colors.accentLight }]}>
                    <Text style={[styles.hoursPreviewNum, { color: colors.accent }]}>{previewHours}</Text>
                    <Text style={[styles.hoursPreviewLabel, { color: colors.textSecondary }]}>hrs</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Description</Text>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
                placeholder="What did you do?"
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <Text style={[styles.label, { color: colors.text }]}>Organization Type</Text>
              <View style={styles.orgRow}>
                {(['Academic', 'Regular'] as OrgType[]).map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.orgBtn, { borderColor: orgType === type ? colors.accent : colors.border }, orgType === type && { backgroundColor: colors.accentLight }]}
                    onPress={() => setOrgType(type)}
                  >
                    <Text style={[styles.orgBtnText, { color: orgType === type ? colors.accent : colors.textSecondary }]}>
                      {type === 'Academic' ? '🏫 Academic' : '🏢 Regular'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {orgType === 'Academic' && (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>School District</Text>
                  <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]} placeholder="e.g. Springfield ISD" placeholderTextColor={colors.textSecondary} value={district} onChangeText={setDistrict} />
                </>
              )}

              <Text style={[styles.label, { color: colors.text }]}>Supervisor Name</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]} placeholder="Jane Doe" placeholderTextColor={colors.textSecondary} value={supervisorName} onChangeText={setSupervisorName} />

              <Text style={[styles.label, { color: colors.text }]}>Supervisor Email</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]} placeholder="supervisor@example.com" placeholderTextColor={colors.textSecondary} value={supervisorEmail} onChangeText={setSupervisorEmail} keyboardType="email-address" autoCapitalize="none" />

              <View style={styles.actions}>
                <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={handleCancel}>
                  <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.accent }]} onPress={handleSubmit}>
                  <Text style={styles.submitBtnText}>Submit</Text>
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
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 12, maxHeight: '92%' },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { padding: 12, borderRadius: 12, borderWidth: 1.5, fontSize: 15 },
  textarea: { minHeight: 70, textAlignVertical: 'top' },
  timeRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  hoursPreview: { padding: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', minWidth: 56 },
  hoursPreviewNum: { fontSize: 20, fontWeight: '800' },
  hoursPreviewLabel: { fontSize: 11 },
  orgRow: { flexDirection: 'row', gap: 8 },
  orgBtn: { flex: 1, padding: 12, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  orgBtnText: { fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 8 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600', fontSize: 15 },
  submitBtn: { flex: 2, padding: 14, borderRadius: 12, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
