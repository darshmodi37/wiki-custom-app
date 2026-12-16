import { useAuth } from '../contexts/AuthContext';
import { canReadPage, canEditPage } from '../lib/permissions';
import type { WikiEntry, FolderTree } from '../types/wiki';

interface PermissionResult {
  canRead: boolean;
  canEdit: boolean;
}

/**
 * Returns read/edit permission flags for the current user against a specific page.
 * Returns false for both when no user is authenticated.
 */
export function usePermissions(page: WikiEntry, folder: FolderTree | null): PermissionResult {
  const { user } = useAuth();

  if (!user) return { canRead: false, canEdit: false };

  return {
    canRead: canReadPage(user, page),
    canEdit: canEditPage(user, page, folder),
  };
}
