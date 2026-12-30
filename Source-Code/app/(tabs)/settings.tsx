import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t } = useLanguage();

  const changeLanguage = async (nextLanguage: 'en' | 'ta') => {
    await setLanguage(nextLanguage);
    Alert.alert(t.languageSaved);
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
        <Text style={styles.title}>{t.settingsTitle}</Text>
        <Text style={styles.description}>{t.settingsDescription}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.language}</Text>
        <Text style={styles.sectionDescription}>{t.chooseLanguage}</Text>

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
                <Text style={[styles.languageText, isActive && styles.languageTextActive]}>
                  {item === 'en' ? t.english : t.tamil}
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
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  description: { marginTop: 8, color: '#EAF2FA', fontSize: 16, lineHeight: 23 },
  section: { marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: '#DDE6F2', backgroundColor: '#FFFFFF', padding: 20 },
  sectionTitle: { color: '#17324D', fontSize: 20, fontWeight: '700' },
  sectionDescription: { marginTop: 6, color: '#5A6878', fontSize: 15 },
  languageRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  languageButton: { flex: 1, minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: '#CBD7E5', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  languageButtonActive: { borderColor: '#1D4E89', backgroundColor: '#1D4E89' },
  languageText: { color: '#17324D', fontSize: 16, fontWeight: '700' },
  languageTextActive: { color: '#FFFFFF' },
});
