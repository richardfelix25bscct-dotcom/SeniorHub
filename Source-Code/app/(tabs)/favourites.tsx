import { FeaturePlaceholder } from '../../src/ui/FeaturePlaceholder';
import { useLanguage } from '../../src/i18n/LanguageContext';

export default function FavouritesScreen() {
  const { t } = useLanguage();
  return (
    <FeaturePlaceholder
      title={t.favouritesTitle}
      description={t.favouritesScreenDescription}
    />
  );
}
