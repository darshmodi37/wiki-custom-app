import type { Role } from './auth';

export type Visibility = 'PRIVATE' | 'INTERNAL' | 'USER_GROUP' | 'PUBLIC';
export type PageStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED';
export type ShareAccessLevel = 'VIEW' | 'EDIT';

export interface PageShare {
  userId: string;
  accessLevel: ShareAccessLevel;
}

export interface WikiEntry {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  folderId: string | null;
  displayOrder: number;
  visibility: Visibility;
  status: PageStatus;
  /** Roles permitted to access this page; empty means unrestricted. */
  allowedRoles: Role[];
  /** Explicit per-user shares for this page. */
  pageShares: PageShare[];
}

export interface FolderTree {
  id: string;
  name: string;
  parentId: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  children: FolderTree[];
  entries: WikiEntry[];
  visibility: Visibility;
  /** Roles permitted to access this folder; empty means unrestricted. */
  allowedRoles: Role[];
  /** User IDs with explicit access to this folder. */
  grantedUserIds: string[];
  /** Group IDs with explicit access to this folder. */
  grantedGroupIds: string[];
}

export interface MoveFolderPayload {
  newParentId: string | null;
  displayOrder: number;
}

export interface MoveWikiEntryPayload {
  folderId: string | null;
  displayOrder: number;
}

export interface CreateFolderPayload {
  name: string;
  parentId: string | null;
  displayOrder: number;
}

/** A flat node used internally by the drag-drop organizer. */
export type NodeKind = 'folder' | 'entry';

export interface FlatNode {
  key: string;
  kind: NodeKind;
  id: string;
  label: string;
  parentId: string | null;
  displayOrder: number;
  depth: number;
}
