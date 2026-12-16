import type { CurrentUser } from '../types/auth';
import type { WikiEntry, FolderTree } from '../types/wiki';

/**
 * Returns true when the user may read the page.
 *
 * Rules:
 * - ADMIN / EDITOR: always.
 * - GROUP_ADMIN: same as EDITOR (read is not scope-restricted, only write is).
 * - READER: only published pages whose visibility and allowedRoles permit them.
 * - Any role: an explicit page_share with VIEW or EDIT access overrides visibility.
 */
export function canReadPage(user: CurrentUser, page: WikiEntry): boolean {
  if (user.role === 'ADMIN' || user.role === 'EDITOR') return true;

  // Explicit per-user grant overrides all visibility restrictions.
  const share = page.pageShares?.find((s) => s.userId === user.id);
  if (share) return true;

  // GROUP_ADMIN can read without additional restriction beyond the grant checks below.
  // (Write scope restriction is enforced in canEditPage.)
  if (user.role === 'GROUP_ADMIN') {
    return page.status === 'PUBLISHED';
  }

  // READER: must be published.
  if (page.status !== 'PUBLISHED') return false;

  // READER: visibility must not be PRIVATE.
  if (page.visibility === 'PRIVATE') return false;

  // READER: if allowedRoles is non-empty the user's role must be listed.
  if (page.allowedRoles.length > 0 && !page.allowedRoles.includes(user.role)) return false;

  return true;
}

/**
 * Returns true when the user may edit the page.
 *
 * Rules:
 * - ADMIN / EDITOR: always (page just needs to exist).
 * - GROUP_ADMIN: only if the containing folder is within their granted scope
 *   (folder.grantedGroupIds intersects user.groupIds OR folder.grantedUserIds includes user.id).
 * - READER: only via an explicit page_share with EDIT access.
 */
export function canEditPage(
  user: CurrentUser,
  page: WikiEntry,
  folder: FolderTree | null,
): boolean {
  if (user.role === 'ADMIN' || user.role === 'EDITOR') return true;

  // Explicit per-user EDIT grant overrides all role and visibility restrictions.
  const share = page.pageShares?.find((s) => s.userId === user.id && s.accessLevel === 'EDIT');
  if (share) return true;

  if (user.role === 'GROUP_ADMIN') {
    if (!folder) return false;
    const inUserGrant = folder.grantedUserIds?.includes(user.id) ?? false;
    const inGroupGrant =
      folder.grantedGroupIds?.some((gid) => user.groupIds.includes(gid)) ?? false;
    return inUserGrant || inGroupGrant;
  }

  // READER: no edit unless explicit EDIT share (already checked above).
  return false;
}
