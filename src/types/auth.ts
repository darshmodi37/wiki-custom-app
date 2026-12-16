export type Role = 'ADMIN' | 'EDITOR' | 'GROUP_ADMIN' | 'READER';

export interface CurrentUser {
  id: string;
  role: Role;
  /** Group IDs the user belongs to — sourced from JWT claims or /api/v1/me */
  groupIds: string[];
  token: string;
}
