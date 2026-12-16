import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PageEditorScreen } from '@/screens/PageEditorScreen';
import { PageListScreen } from '@/screens/PageListScreen';
import { PageViewScreen } from '@/screens/PageViewScreen';
import { setCallerId } from '@/lib/apiClient';
import type { Page } from '@/types/api';

// Demo caller identity — replace with real auth flow when implemented.
// This must be a valid AppUser.Id from the backend database.
setCallerId('00000000-0000-0000-0000-000000000001');

// Placeholder folder ID — replace with a real folder ID or fold into proper navigation.
const DEMO_FOLDER_ID = '00000000-0000-0000-0000-000000000001';

type Screen =
  | { name: 'list' }
  | { name: 'editor'; pageId?: string }
  | { name: 'view'; pageId: string };

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'list' });

  function navigate(next: Screen) {
    setScreen(next);
  }

  function renderScreen() {
    switch (screen.name) {
      case 'list':
        return (
          <PageListScreen
            folderId={DEMO_FOLDER_ID}
            folderName="Pages"
            onCreatePage={() => navigate({ name: 'editor' })}
            onEditPage={(page: Page) => navigate({ name: 'editor', pageId: page.id })}
            onViewPage={(page: Page) => navigate({ name: 'view', pageId: page.id })}
          />
        );

      case 'editor':
        return (
          <PageEditorScreen
            folderId={DEMO_FOLDER_ID}
            pageId={screen.pageId}
            onSaved={() => navigate({ name: 'list' })}
            onCancel={() => navigate({ name: 'list' })}
          />
        );

      case 'view':
        return (
          <PageViewScreen
            pageId={screen.pageId}
            onEdit={() => navigate({ name: 'editor', pageId: screen.pageId })}
            onBack={() => navigate({ name: 'list' })}
          />
        );
    }
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        {renderScreen()}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
