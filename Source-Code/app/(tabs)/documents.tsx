import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadDocumentProgress, saveDocumentProgress, type DocumentProgress } from '../../src/data/documentProgress';
import { useAccessibility } from '../../src/i18n/AccessibilityContext';
import { useLanguage } from '../../src/i18n/LanguageContext';
import { useSchemeCatalog } from '../../src/i18n/SchemeCatalogContext';
import { useAuth } from '../../src/i18n/AuthContext';

export default function DocumentsScreen() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();
  const { fontScale } = useAccessibility();
  const { schemes, translations } = useSchemeCatalog();
  const [progress, setProgress] = useState<DocumentProgress>({});
  const [expandedScheme, setExpandedScheme] = useState<string | null>('ignaps');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const loadGeneration = useRef(0);

  const loadProgress = useCallback(async () => {
    const generation = ++loadGeneration.current;
    setIsLoading(true);
    setLoadError(false);
    setProgress({});
    if (!userId) {
      setIsLoading(false);
      return;
    }
    try {
      const savedProgress = await loadDocumentProgress(userId);
      if (loadGeneration.current === generation) setProgress(savedProgress);
    } catch {
      if (loadGeneration.current === generation) setLoadError(true);
    } finally {
      if (loadGeneration.current === generation) setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadProgress();
    return () => {
      loadGeneration.current += 1;
    };
  }, [loadProgress]);

  const documentRows = useMemo(
    () => schemes.flatMap((scheme) => {
      const localScheme = translations[scheme.id][language];
      return localScheme.requiredDocuments.map((documentName, index) => ({
        scheme,
        documentName,
        key: `${scheme.id}:${index}`,
      }));
    }),
    [language, schemes, translations],
  );
  const completedCount = documentRows.filter((item) => progress[item.key]).length;
  const progressPercent = documentRows.length === 0
    ? 0
    : Math.round((completedCount / documentRows.length) * 100);

  const toggleDocument = async (documentKey: string) => {
    if (!userId) return;
    const nextProgress = {
      ...progress,
      [documentKey]: !progress[documentKey],
    };

    setIsSaving(true);
    setSaveError(false);
    try {
      await saveDocumentProgress(userId, nextProgress);
      setProgress(nextProgress);
    } catch {
      setSaveError(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: 29 * fontScale, lineHeight: 38 * fontScale }]}>
          {t.documentsTitle}
        </Text>
        <Text style={[styles.description, { fontSize: 17 * fontScale, lineHeight: 26 * fontScale }]}>
          {t.documentsIntro}
        </Text>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeading}>
          <Text style={[styles.progressTitle, { fontSize: 19 * fontScale, lineHeight: 27 * fontScale }]}>
            {t.documentsOverallProgress}
          </Text>
          <Text
            accessibilityLabel={`${completedCount} of ${documentRows.length} ${t.documentsComplete}`}
            style={[styles.progressCount, { fontSize: 16 * fontScale }]}
          >
            {completedCount}/{documentRows.length}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: progressPercent }}
          accessibilityLabel={t.documentsOverallProgress}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
        <Text style={[styles.progressCaption, { fontSize: 15 * fontScale }]}>
          {progressPercent}% · {t.documentsComplete}
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { fontSize: 22 * fontScale, lineHeight: 30 * fontScale }]}>
        {t.documentsSchemesHeading}
      </Text>

      {isLoading ? (
        <View style={styles.messageCard}>
          <Text style={[styles.messageText, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>
            {t.documentsLoading}
          </Text>
        </View>
      ) : loadError ? (
        <View style={styles.messageCard}>
          <Text accessibilityRole="alert" style={[styles.errorText, { fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>
            {t.documentsLoadError}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadProgress()}
            style={styles.retryButton}
          >
            <Text style={[styles.retryButtonText, { fontSize: 17 * fontScale }]}>
              {t.documentsTryAgain}
            </Text>
          </Pressable>
        </View>
      ) : (
        schemes.map((scheme) => {
          const localScheme = translations[scheme.id][language];
          const documentItems = localScheme.requiredDocuments.map((documentName, index) => ({
            documentName,
            key: `${scheme.id}:${index}`,
          }));
          const schemeCompleted = documentItems.filter((item) => progress[item.key]).length;
          const isExpanded = expandedScheme === scheme.id;
          const schemeProgress = Math.round((schemeCompleted / documentItems.length) * 100);

          return (
            <View key={scheme.id} style={styles.schemeCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isExpanded }}
                accessibilityLabel={`${localScheme.name}. ${schemeCompleted} of ${documentItems.length} ${t.documentsComplete}. ${isExpanded ? t.documentsCollapse : t.documentsExpand}`}
                onPress={() => setExpandedScheme(isExpanded ? null : scheme.id)}
                style={({ pressed }) => [
                  styles.schemeHeader,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.schemeHeaderText}>
                  <Text style={[styles.schemeName, { fontSize: 19 * fontScale, lineHeight: 27 * fontScale }]}>
                    {localScheme.name}
                  </Text>
                  <Text style={[styles.schemeCount, { fontSize: 15 * fontScale, lineHeight: 22 * fontScale }]}>
                    {schemeCompleted}/{documentItems.length} {t.documentsComplete}
                  </Text>
                </View>
                <Text style={styles.expandIndicator} accessibilityElementsHidden>
                  {isExpanded ? '−' : '+'}
                </Text>
              </Pressable>

              <View
                accessibilityRole="progressbar"
                accessibilityValue={{ min: 0, max: 100, now: schemeProgress }}
                accessibilityLabel={`${localScheme.name}: ${schemeProgress}%`}
                style={styles.schemeProgressTrack}
              >
                <View style={[styles.schemeProgressFill, { width: `${schemeProgress}%` }]} />
              </View>

              {isExpanded ? (
                <View style={styles.documentList}>
                  {documentItems.map((item) => {
                    const isCompleted = Boolean(progress[item.key]);
                    return (
                      <Pressable
                        key={item.key}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isCompleted, disabled: isSaving }}
                        accessibilityLabel={`${item.documentName}. ${isCompleted ? t.documentsMarkIncomplete : t.documentsMarkComplete}`}
                        disabled={isSaving}
                        onPress={() => void toggleDocument(item.key)}
                        style={({ pressed }) => [
                          styles.documentRow,
                          pressed && styles.pressed,
                          isSaving && styles.disabled,
                        ]}
                      >
                        <View style={[styles.checkbox, isCompleted && styles.checkboxChecked]}>
                          {isCompleted ? <Text style={styles.checkmark}>✓</Text> : null}
                        </View>
                        <Text
                          style={[
                            styles.documentName,
                            { fontSize: 17 * fontScale, lineHeight: 25 * fontScale },
                            isCompleted && styles.documentCompleted,
                          ]}
                        >
                          {item.documentName}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })
      )}

      {saveError ? (
        <Text accessibilityRole="alert" style={[styles.errorText, { fontSize: 16 * fontScale, lineHeight: 24 * fontScale }]}>
          {t.documentsSaveError}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    borderRadius: 20,
    backgroundColor: '#17324D',
    padding: 22,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    lineHeight: 38,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 26,
  },
  progressCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  progressTitle: {
    flex: 1,
    color: '#17324D',
    fontSize: 19,
    lineHeight: 27,
    fontWeight: '700',
  },
  progressCount: {
    color: '#17324D',
    fontSize: 16,
    fontWeight: '700',
  },
  progressTrack: {
    height: 14,
    marginTop: 14,
    overflow: 'hidden',
    borderRadius: 7,
    backgroundColor: '#D5DEE8',
  },
  progressFill: {
    height: '100%',
    borderRadius: 7,
    backgroundColor: '#17603A',
  },
  progressCaption: {
    marginTop: 8,
    color: '#35465B',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 8,
    color: '#17324D',
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
  },
  schemeCard: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  schemeHeader: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  schemeHeaderText: {
    flex: 1,
    paddingVertical: 12,
  },
  schemeName: {
    color: '#17324D',
    fontSize: 19,
    lineHeight: 27,
    fontWeight: '700',
  },
  schemeCount: {
    marginTop: 4,
    color: '#35465B',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  expandIndicator: {
    minWidth: 42,
    minHeight: 42,
    color: '#174478',
    fontSize: 28,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontWeight: '700',
  },
  schemeProgressTrack: {
    height: 8,
    marginBottom: 10,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: '#D5DEE8',
  },
  schemeProgressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#17603A',
  },
  documentList: {
    paddingBottom: 8,
  },
  documentRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#D7DFE8',
    paddingVertical: 10,
    gap: 12,
  },
  checkbox: {
    width: 30,
    height: 30,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#52657A',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    borderColor: '#174478',
    backgroundColor: '#174478',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
  },
  documentName: {
    flex: 1,
    color: '#26384D',
    fontSize: 17,
    lineHeight: 25,
  },
  documentCompleted: {
    color: '#35465B',
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.58,
  },
  messageCard: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#8797AA',
    backgroundColor: '#FFFFFF',
    padding: 18,
  },
  messageText: {
    color: '#26384D',
    fontSize: 17,
    lineHeight: 25,
  },
  errorText: {
    marginTop: 12,
    color: '#8B1E16',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700',
  },
  retryButton: {
    minHeight: 56,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: '#174478',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
