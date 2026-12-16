// Shared TypeScript types for the Wiki API.
// Each interface mirrors the corresponding response DTO returned by the Spring Boot backend.
export type ShareAccessLevel = 'View' | 'Edit';

export type PageStatus = 'Draft' | 'Review' | 'Published';

export type Role = 'Admin' | 'Editor' | 'GroupAdmin' | 'Reader';

export type Visibility = 'Private' | 'Internal' | 'UserGroup';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Folder {
  id: string;
  name: string;
  visibility: Visibility;
  parentId: string | null;
}

export interface Group {
  id: string;
  name: string;
  memberCount: number;
}

export interface FolderUserGrant {
  folderId: string;
  userId: string;
  userEmail: string;
  userName: string;
}

export interface FolderGroupGrant {
  folderId: string;
  groupId: string;
  groupName: string;
}

export interface UpdateVisibilityRequest {
  visibility: Visibility;
}

export interface UpdateRoleRequest {
  role: Role;
}

export interface CreateFolderRequest {
  name: string;
  parentId: string | null;
}

export interface RenameFolderRequest {
  name: string;
}

export interface MoveFolderRequest {
  parentId: string | null;
}

export interface Page {
  id: string;
  folderId: string;
  title: string;
  slug: string;
  content: string;
  status: PageStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface CreatePageRequest {
  title: string;
  folderId: string;
  content?: string;
}

export interface UpdatePageRequest {
  title?: string;
  content?: string;
}

export interface PageShare {
  pageId: string;
  userId: string;
  userEmail: string;
  userName: string;
  accessLevel: ShareAccessLevel;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertPageShareRequest {
  accessLevel: ShareAccessLevel;
}

export interface Attachment {
  id: string;
  pageId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  createdBy: string;
}
