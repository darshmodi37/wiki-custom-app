import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PageShareScreen } from '@/screens/PageShareScreen';
import { setCallerId } from '@/lib/apiClient';

// Demo caller identity — replace with real auth flow when implemented.
// This must be a valid AppUser.Id from the backend database.
setCallerId('00000000-0000-0000-0000-000000000001');

// Demo page id — replace with navigation-supplied value from the wiki browser.
const DEMO_PAGE_ID = '00000000-0000-0000-0000-000000000002';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <PageShareScreen pageId={DEMO_PAGE_ID} pageTitle="Getting Started Guide" />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
