import { FeaturePlaceholder } from '../../src/ui/FeaturePlaceholder';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function DocumentsScreen() {
  const { t } = useLanguage();
  return (
    <FeaturePlaceholder
      title={t.documentsTitle}
      description={t.documentsDescription}
    />
  );
}
