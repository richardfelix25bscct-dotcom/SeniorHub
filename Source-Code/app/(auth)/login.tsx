import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useAuth } from '../../src/i18n/AuthContext';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { fontScale } = useAccessibility();
  const { t } = useLanguage();
  const { isConfigured, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const submit = async () => {
    if (!isConfigured || isSubmitting) return;
    setIsSubmitting(true);
    setHasError(false);
    try {
      await signIn(email, password);
    } catch {
      console.error('Supabase sign-in failed.');
      setHasError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>
            {t.authLoginTitle}
          </Text>
          <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
            {t.authLoginDescription}
          </Text>
        </View>

        <View style={styles.form}>
          {!isConfigured ? (
            <Text accessibilityRole="alert" style={[styles.error, { fontSize: 17 * fontScale }]}>
              {t.authConfigurationMissing}
            </Text>
          ) : null}
          {hasError ? (
            <Text accessibilityRole="alert" style={[styles.error, { fontSize: 17 * fontScale }]}>
              {t.authRequestFailed}
            </Text>
          ) : null}

          <Text style={[styles.label, { fontSize: 17 * fontScale }]}>{t.authEmail}</Text>
          <TextInput
            accessibilityLabel={t.authEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onChangeText={setEmail}
            style={[styles.input, { fontSize: 18 * fontScale }]}
            textContentType="emailAddress"
            value={email}
          />

          <Text style={[styles.label, { fontSize: 17 * fontScale }]}>{t.authPassword}</Text>
          <TextInput
            accessibilityLabel={t.authPassword}
            autoCapitalize="none"
            autoComplete="password"
            onChangeText={setPassword}
            secureTextEntry
            style={[styles.input, { fontSize: 18 * fontScale }]}
            textContentType="password"
            value={password}
          />

          <Pressable
            accessibilityRole="button"
            disabled={!isConfigured || isSubmitting || !email || !password}
            onPress={() => void submit()}
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || isSubmitting) && styles.pressed,
              (!isConfigured || !email || !password) && styles.disabled,
            ]}
          >
            <Text style={[styles.primaryText, { fontSize: 18 * fontScale }]}>
              {t.authSignIn}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(auth)/register')}
            style={styles.linkButton}
          >
            <Text style={[styles.linkText, { fontSize: 17 * fontScale }]}>
              {t.authNeedAccount}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8FC' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20 },
  header: { borderRadius: 20, backgroundColor: '#17324D', padding: 22 },
  title: { color: '#FFFFFF', fontSize: 29, lineHeight: 38, fontWeight: '700' },
  description: { marginTop: 8, color: '#FFFFFF', fontSize: 17, lineHeight: 26 },
  form: { marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: '#DDE6F2', backgroundColor: '#FFFFFF', padding: 20 },
  label: { marginTop: 14, color: '#17324D', fontSize: 17, fontWeight: '700' },
  input: { minHeight: 58, marginTop: 7, borderRadius: 12, borderWidth: 1, borderColor: '#7A8CA2', backgroundColor: '#FFFFFF', paddingHorizontal: 14, color: '#172B43' },
  primaryButton: { minHeight: 60, marginTop: 22, borderRadius: 14, backgroundColor: '#174478', alignItems: 'center', justifyContent: 'center', padding: 12 },
  primaryText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  linkButton: { minHeight: 56, marginTop: 8, alignItems: 'center', justifyContent: 'center', padding: 8 },
  linkText: { color: '#174478', fontSize: 17, fontWeight: '700', textAlign: 'center', textDecorationLine: 'underline' },
  error: { marginBottom: 8, color: '#8B1E16', fontSize: 17, lineHeight: 25, fontWeight: '700' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.55 },
});
