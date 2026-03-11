import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Switch, TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ACCENT_COLORS } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const ACCENT_LABELS: Record<string, string> = {
  teal: 'Teal',
  blue: 'Blue',
  purple: 'Purple',
  red: 'Red',
  amber: 'Amber',
};

export default function SettingsScreen() {
  const { colors, dark, toggleDark, accentKey, setAccent } = useTheme();
  const { user, signOut, updateGoal } = useAuth();
  const [goalInput, setGoalInput] = useState(String(user?.goalHours ?? 60));
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleSaveGoal = () => {
    const val = parseInt(goalInput);
    if (!isNaN(val) && val > 0 && val <= 500) {
      updateGoal(val);
      Alert.alert('Saved', `Goal updated to ${val} hours.`);
    } else {
      Alert.alert('Invalid', 'Please enter a number between 1 and 500.');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === '#f1f5f9' ? 'light-content' : 'dark-content'} />
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Profile</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
              <Text style={styles.avatarText}>{user?.initial ?? 'S'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.text }]}>{user?.name}</Text>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
              <View style={[styles.providerBadge, { backgroundColor: colors.accentLight }]}>
                <Text style={[styles.providerBadgeText, { color: colors.accent }]}>
                  {user?.provider === 'google' ? '🔵 Google' : '🟦 Microsoft'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Goal */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Hour Goal</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Target Hours</Text>
          <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>
            Set your total volunteer hour goal (e.g., 60 for graduation)
          </Text>
          <View style={styles.goalInputRow}>
            <TextInput
              style={[styles.goalInput, { backgroundColor: colors.inputBackground, color: colors.text, borderColor: colors.border }]}
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="number-pad"
              maxLength={3}
              selectTextOnFocus
            />
            <Text style={[styles.goalUnit, { color: colors.textSecondary }]}>hours</Text>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.accent }]}
              onPress={handleSaveGoal}
            >
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Appearance */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Appearance</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="moon-outline" size={20} color={colors.accent} />
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
                <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>Switch to dark theme</Text>
              </View>
            </View>
            <Switch
              value={dark}
              onValueChange={toggleDark}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.settingLabel, { color: colors.text }]}>Accent Color</Text>
          <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>Customize the app's highlight color</Text>
          <View style={styles.colorGrid}>
            {Object.entries(ACCENT_COLORS).map(([key, hex]) => (
              <TouchableOpacity
                key={key}
                style={[styles.colorSwatch, { backgroundColor: hex }]}
                onPress={() => setAccent(key)}
                activeOpacity={0.8}
              >
                {accentKey === key && (
                  <Ionicons name="checkmark" size={18} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notifications */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Notifications</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="notifications-outline" size={20} color={colors.accent} />
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Hour Reminders</Text>
                <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>Weekly reminder to log hours</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={[styles.signOutBtn, { backgroundColor: '#fee2e2' }]}
          onPress={handleSignOut}
        >
          <Ionicons name="log-out-outline" size={20} color="#dc2626" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={[styles.versionText, { color: colors.textSecondary }]}>
          Voluntracker v1.0.0 • Built with ❤️
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 22, fontWeight: '700' },
  scroll: { padding: 16, gap: 8, paddingBottom: 40 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    gap: 10,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  profileRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 22 },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 17, fontWeight: '700' },
  profileEmail: { fontSize: 13 },
  providerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  providerBadgeText: { fontSize: 12, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  settingDesc: { fontSize: 12, marginTop: 1 },
  divider: { height: 1, marginVertical: 4 },
  goalInputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  goalInput: {
    width: 80,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  goalUnit: { fontSize: 15 },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  colorGrid: { flexDirection: 'row', gap: 12, marginTop: 4 },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  signOutText: { color: '#dc2626', fontWeight: '700', fontSize: 16 },
  versionText: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
