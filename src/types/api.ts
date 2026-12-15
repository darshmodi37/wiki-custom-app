export type ShareAccessLevel = 'View' | 'Edit';

export type PageStatus = 'Draft' | 'Review' | 'Published';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: PageStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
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
