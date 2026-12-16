import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { moveFolder, moveWikiEntry } from '../api/apiClient';
import type { MoveFolderPayload, MoveWikiEntryPayload } from '../types/wiki';
import { FOLDER_TREE_KEY } from './useFolderTree';

export function useMoveFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ folderId, payload }: { folderId: string; payload: MoveFolderPayload }) =>
      moveFolder(folderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FOLDER_TREE_KEY });
    },
  });
}

export function useMoveWikiEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, payload }: { entryId: string; payload: MoveWikiEntryPayload }) =>
      moveWikiEntry(entryId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FOLDER_TREE_KEY });
    },
  });
}

/** Extracts a user-readable error message from an axios error, calling out 403 specifically. */
export function extractMoveError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.response?.status === 403) return 'You do not have permission to move this item.';
    if (err.response?.status === 404) return 'Item not found.';
    return err.message;
  }
  return 'An unexpected error occurred.';
}
