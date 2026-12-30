import { FeaturePlaceholder } from '../../src/ui/FeaturePlaceholder';

export default function HomeScreen() {
  return (
    <FeaturePlaceholder
      title="SeniorHub"
      description="Find government schemes, check eligibility, and keep important documents ready."
      links={[
        { href: '/schemes', label: 'Browse schemes' },
        { href: '/eligibility', label: 'Check eligibility' },
        { href: '/documents', label: 'Manage documents' },
      ]}
    />
  );
}
