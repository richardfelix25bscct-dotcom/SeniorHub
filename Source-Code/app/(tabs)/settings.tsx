import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useAuth } from '../../src/i18n/AuthContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t } = useLanguage();
  const { fontScale, fontScaleOptions, preferenceLoadFailed, setFontScale } = useAccessibility();
  const { user, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const changeLanguage = async (nextLanguage: 'en' | 'ta') => {
    try {
      await setLanguage(nextLanguage);
      Alert.alert(t.languageSaved);
    } catch {
      Alert.alert(t.unableToSaveSetting);
    }
  };

  const changeFontScale = async (nextFontScale: (typeof fontScaleOptions)[number]) => {
    try {
      await setFontScale(nextFontScale);
    } catch {
      Alert.alert(t.unableToSaveSetting);
    }
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      console.error('Supabase sign-out failed.');
      Alert.alert(t.authSignOutFailed);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: 28 * fontScale, lineHeight: 36 * fontScale }]}>{t.settingsTitle}</Text>
        <Text style={[styles.description, { fontSize: 18 * fontScale, lineHeight: 27 * fontScale }]}>{t.settingsDescription}</Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { fontSize: 22 * fontScale, lineHeight: 29 * fontScale }]}>{t.language}</Text>
        <Text style={[styles.sectionDescription, { fontSize: 17 * fontScale, lineHeight: 24 * fontScale }]}>{t.chooseLanguage}</Text>

        <View style={styles.languageRow}>
          {(['en', 'ta'] as const).map((item) => {
            const isActive = language === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => changeLanguage(item)}
                style={[styles.languageButton, isActive && styles.languageButtonActive]}
              >
                <Text style={[styles.languageText, { fontSize: 18 * fontScale }, isActive && styles.languageTextActive]}>
                  {item === 'en' ? t.english : t.tamil}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { fontSize: 22 * fontScale, lineHeight: 29 * fontScale }]}>
            {t.authSignedInAs}
          </Text>
          <Text style={[styles.sectionDescription, { fontSize: 17 * fontScale, lineHeight: 24 * fontScale }]}>
            {user?.email}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={isSigningOut}
            onPress={() => void handleSignOut()}
            style={({ pressed }) => [
              styles.signOutButton,
              (pressed || isSigningOut) && styles.signOutPressed,
            ]}
          >
            <Text style={[styles.signOutText, { fontSize: 18 * fontScale }]}>
              {t.authSignOut}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { fontSize: 22 * fontScale, lineHeight: 29 * fontScale }]}>{t.textSize}</Text>
        <Text style={[styles.sectionDescription, { fontSize: 17 * fontScale, lineHeight: 24 * fontScale }]}>{t.textSizeDescription}</Text>
        {preferenceLoadFailed ? (
          <Text style={[styles.errorText, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
            {t.settingLoadError}
          </Text>
        ) : null}
        <View style={styles.languageRow}>
          {fontScaleOptions.map((option, index) => {
            const isActive = fontScale === option;
            const label = index === 0
              ? t.textSizeStandard
              : index === 1
                ? t.textSizeLarge
                : t.textSizeExtraLarge;

            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityLabel={`${label}, ${Math.round(option * 100)} percent`}
                accessibilityState={{ selected: isActive }}
                onPress={() => changeFontScale(option)}
                style={[styles.languageButton, isActive && styles.languageButtonActive]}
              >
                <Text style={[styles.languageText, { fontSize: 16 * fontScale }, isActive && styles.languageTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8FC' },
  content: { paddingHorizontal: 20 },
  header: { borderRadius: 20, backgroundColor: '#17324D', padding: 22 },
  title: { color: '#FFFFFF', fontSize: 28, lineHeight: 36, fontWeight: '700' },
  description: { marginTop: 8, color: '#FFFFFF', fontSize: 18, lineHeight: 27 },
  section: { marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: '#DDE6F2', backgroundColor: '#FFFFFF', padding: 20 },
  sectionTitle: { color: '#17324D', fontSize: 20, fontWeight: '700' },
  sectionDescription: { marginTop: 6, color: '#435267', fontSize: 17, lineHeight: 24 },
  languageRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  languageButton: { flex: 1, minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: '#AAB8C8', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  languageButtonActive: { borderColor: '#1D4E89', backgroundColor: '#1D4E89' },
  languageText: { color: '#17324D', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  languageTextActive: { color: '#FFFFFF' },
  errorText: { marginTop: 10, color: '#8B1E16' },
  signOutButton: { minHeight: 58, marginTop: 16, borderRadius: 14, borderWidth: 2, borderColor: '#8B1E16', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  signOutText: { color: '#8B1E16', fontSize: 18, fontWeight: '700' },
  signOutPressed: { opacity: 0.75 },
});
