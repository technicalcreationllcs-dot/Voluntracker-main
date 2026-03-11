import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  StatusBar, SafeAreaView, Image, Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signInWithGoogle, signInWithMicrosoft, loading } = useAuth();
  const [activeBtn, setActiveBtn] = useState<string | null>(null);

  const handleGoogle = async () => {
    setActiveBtn('google');
    await signInWithGoogle();
    setActiveBtn(null);
  };

  const handleMicrosoft = async () => {
    setActiveBtn('microsoft');
    await signInWithMicrosoft();
    setActiveBtn(null);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.text === '#f1f5f9' ? 'light-content' : 'dark-content'} />
      <View style={styles.container}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoIcon, { backgroundColor: colors.accent }]}>
            <Text style={styles.logoIconText}>V</Text>
          </View>
          <Text style={[styles.logoText, { color: colors.accent }]}>Voluntracker</Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            Automated volunteer hour verification
          </Text>
        </View>

        {/* Cards */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadowColor }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Sign In</Text>
          <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
            Use your school or district account to continue
          </Text>

          {/* Google Button */}
          <TouchableOpacity
            style={[styles.authBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
            onPress={handleGoogle}
            disabled={loading}
            activeOpacity={0.8}
          >
            {activeBtn === 'google' ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <>
                <View style={styles.providerIconContainer}>
                  <Text style={styles.googleIconText}>G</Text>
                </View>
                <Text style={[styles.authBtnText, { color: colors.text }]}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Microsoft Button */}
          <TouchableOpacity
            style={[styles.authBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
            onPress={handleMicrosoft}
            disabled={loading}
            activeOpacity={0.8}
          >
            {activeBtn === 'microsoft' ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <>
                <View style={[styles.providerIconContainer, styles.msIconContainer]}>
                  <View style={styles.msGrid}>
                    <View style={[styles.msSquare, { backgroundColor: '#f25022' }]} />
                    <View style={[styles.msSquare, { backgroundColor: '#7fba00' }]} />
                    <View style={[styles.msSquare, { backgroundColor: '#00a4ef' }]} />
                    <View style={[styles.msSquare, { backgroundColor: '#ffb900' }]} />
                  </View>
                </View>
                <Text style={[styles.authBtnText, { color: colors.text }]}>Continue with Microsoft</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={[styles.domainNote, { color: colors.textSecondary }]}>
            Only school-issued accounts are accepted
          </Text>
        </View>

        {/* Footer */}
        <Text style={[styles.footer, { color: colors.textSecondary }]}>
          Your hours are verified by supervisors and stored securely
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 24,
  },
  logoContainer: {
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  logoIconText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ffffff',
  },
  logoText: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 15,
    textAlign: 'center',
  },
  card: {
    borderRadius: 20,
    padding: 24,
    gap: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
    minHeight: 52,
  },
  providerIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  msIconContainer: {
    backgroundColor: 'transparent',
  },
  msGrid: {
    width: 24,
    height: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  msSquare: {
    width: 11,
    height: 11,
  },
  authBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  domainNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  footer: {
    fontSize: 12,
    textAlign: 'center',
  },
});
