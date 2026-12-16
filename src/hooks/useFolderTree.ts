import { useQuery } from '@tanstack/react-query';
import { getFolderTree } from '../api/apiClient';
import type { FlatNode, FolderTree, WikiEntry } from '../types/wiki';

export const FOLDER_TREE_KEY = ['folderTree'] as const;

export function useFolderTree() {
  return useQuery({
    queryKey: FOLDER_TREE_KEY,
    queryFn: getFolderTree,
  });
}

/** Flattens the recursive folder tree into a depth-annotated list for the drag-drop organizer. */
export function flattenTree(roots: FolderTree[], depth = 0): FlatNode[] {
  const nodes: FlatNode[] = [];
  for (const folder of roots) {
    nodes.push({
      key: `folder-${folder.id}`,
      kind: 'folder',
      id: folder.id,
      label: folder.name,
      parentId: folder.parentId,
      displayOrder: folder.displayOrder,
      depth,
    });
    for (const entry of folder.entries) {
      nodes.push(entryToNode(entry, folder.id, depth + 1));
    }
    nodes.push(...flattenTree(folder.children, depth + 1));
  }
  return nodes;
}

function entryToNode(entry: WikiEntry, parentId: string | null, depth: number): FlatNode {
  return {
    key: `entry-${entry.id}`,
    kind: 'entry',
    id: entry.id,
    label: entry.title,
    parentId,
    displayOrder: entry.displayOrder,
    depth,
  };
}
