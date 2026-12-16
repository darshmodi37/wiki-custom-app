import type { Folder } from '@/types/api';

export type FolderNode = Folder & { depth: number };

export function buildFlatTree(folders: Folder[]): FolderNode[] {
  const childrenMap = new Map<string | null, Folder[]>();
  for (const folder of folders) {
    const key = folder.parentId;
    if (!childrenMap.has(key)) childrenMap.set(key, []);
    childrenMap.get(key)!.push(folder);
  }

  const result: FolderNode[] = [];

  function visit(parentId: string | null, depth: number) {
    for (const folder of childrenMap.get(parentId) ?? []) {
      result.push({ ...folder, depth });
      visit(folder.id, depth + 1);
    }
  }

  visit(null, 0);
  return result;
}

export function getDescendantIds(folders: Folder[], folderId: string): Set<string> {
  const childrenMap = new Map<string, string[]>();
  for (const f of folders) {
    if (f.parentId) {
      if (!childrenMap.has(f.parentId)) childrenMap.set(f.parentId, []);
      childrenMap.get(f.parentId)!.push(f.id);
    }
  }

  const result = new Set<string>();

  function collect(id: string) {
    result.add(id);
    for (const childId of childrenMap.get(id) ?? []) {
      collect(childId);
    }
  }

  collect(folderId);
  return result;
}
