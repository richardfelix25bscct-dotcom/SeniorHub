import { FeaturePlaceholder } from '../../src/ui/FeaturePlaceholder';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function EligibilityScreen() {
  const { t } = useLanguage();
  return (
    <FeaturePlaceholder
      title={t.eligibilityTitle}
      description={t.eligibilityDescription}
    />
  );
}
