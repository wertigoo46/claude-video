import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen scroll={false}>
      <EmptyState
        icon="alert"
        title="Page not found"
        message="This screen doesn't exist. It may have moved in an update."
        action={{ label: 'Go to Home', onPress: () => router.replace('/') }}
      />
    </Screen>
  );
}
