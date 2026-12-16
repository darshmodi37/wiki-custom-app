import { canReadPage, canEditPage } from '../lib/permissions';
import type { CurrentUser } from '../types/auth';
import type { WikiEntry, FolderTree } from '../types/wiki';

function makeUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return { id: 'u1', role: 'READER', groupIds: [], token: 'tok', ...overrides };
}

function makePage(overrides: Partial<WikiEntry> = {}): WikiEntry {
  return {
    id: 'p1',
    title: 'Page',
    slug: 'page',
    content: '',
    category: null,
    tags: [],
    createdAt: '',
    updatedAt: '',
    isArchived: false,
    folderId: 'f1',
    displayOrder: 0,
    visibility: 'INTERNAL',
    status: 'PUBLISHED',
    allowedRoles: [],
    pageShares: [],
    ...overrides,
  };
}

function makeFolder(overrides: Partial<FolderTree> = {}): FolderTree {
  return {
    id: 'f1',
    name: 'Folder',
    parentId: null,
    displayOrder: 0,
    createdAt: '',
    updatedAt: '',
    children: [],
    entries: [],
    visibility: 'INTERNAL',
    allowedRoles: [],
    grantedUserIds: [],
    grantedGroupIds: [],
    ...overrides,
  };
}

// AC-1: Editor can edit a page in any folder.
describe('Editor', () => {
  const editor = makeUser({ role: 'EDITOR' });

  it('can edit any published page', () => {
    expect(canEditPage(editor, makePage(), makeFolder())).toBe(true);
  });

  it('can edit a draft page', () => {
    expect(canEditPage(editor, makePage({ status: 'DRAFT' }), makeFolder())).toBe(true);
  });

  it('can edit a private page', () => {
    expect(canEditPage(editor, makePage({ visibility: 'PRIVATE' }), makeFolder())).toBe(true);
  });

  it('can read a draft private page', () => {
    expect(canReadPage(editor, makePage({ status: 'DRAFT', visibility: 'PRIVATE' }))).toBe(true);
  });
});

// AC-2: Group Admin can only edit pages in authorized groups/folders.
describe('Group Admin', () => {
  const groupAdmin = makeUser({ role: 'GROUP_ADMIN', groupIds: ['g1'] });

  it('can edit a page in a folder granted to their group', () => {
    const folder = makeFolder({ grantedGroupIds: ['g1'] });
    expect(canEditPage(groupAdmin, makePage(), folder)).toBe(true);
  });

  it('can edit a page in a folder granted explicitly to them', () => {
    const folder = makeFolder({ grantedUserIds: ['u1'] });
    expect(canEditPage(groupAdmin, makePage(), folder)).toBe(true);
  });

  it('cannot edit a page outside granted folders', () => {
    const folder = makeFolder({ grantedGroupIds: ['g99'], grantedUserIds: [] });
    expect(canEditPage(groupAdmin, makePage(), folder)).toBe(false);
  });

  it('cannot edit when folder is null', () => {
    expect(canEditPage(groupAdmin, makePage(), null)).toBe(false);
  });
});

// AC-3: Reader can only read published pages with allowed visibility.
describe('Reader', () => {
  const reader = makeUser({ role: 'READER' });

  it('cannot read a private draft page', () => {
    expect(canReadPage(reader, makePage({ status: 'DRAFT', visibility: 'PRIVATE' }))).toBe(false);
  });

  it('cannot read a published private page', () => {
    expect(canReadPage(reader, makePage({ visibility: 'PRIVATE' }))).toBe(false);
  });

  it('cannot read a draft internal page', () => {
    expect(canReadPage(reader, makePage({ status: 'DRAFT', visibility: 'INTERNAL' }))).toBe(false);
  });

  it('can read a published internal page', () => {
    expect(canReadPage(reader, makePage({ status: 'PUBLISHED', visibility: 'INTERNAL' }))).toBe(true);
  });

  it('cannot edit any page without an explicit grant', () => {
    expect(canEditPage(reader, makePage(), makeFolder())).toBe(false);
  });
});

// AC-4: Explicit user grant allows page edit regardless of visibility.
describe('Explicit user grant', () => {
  const reader = makeUser({ role: 'READER' });

  it('allows edit when user has EDIT share on a private draft page', () => {
    const page = makePage({
      visibility: 'PRIVATE',
      status: 'DRAFT',
      pageShares: [{ userId: 'u1', accessLevel: 'EDIT' }],
    });
    expect(canEditPage(reader, page, makeFolder())).toBe(true);
  });

  it('allows read when user has VIEW share on a private draft page', () => {
    const page = makePage({
      visibility: 'PRIVATE',
      status: 'DRAFT',
      pageShares: [{ userId: 'u1', accessLevel: 'VIEW' }],
    });
    expect(canReadPage(reader, page)).toBe(true);
  });

  it('does not allow edit with only a VIEW share', () => {
    const page = makePage({
      pageShares: [{ userId: 'u1', accessLevel: 'VIEW' }],
    });
    expect(canEditPage(reader, page, makeFolder())).toBe(false);
  });

  it('allows edit for Group Admin outside their scope when EDIT share present', () => {
    const groupAdmin = makeUser({ role: 'GROUP_ADMIN', groupIds: [] });
    const page = makePage({
      pageShares: [{ userId: 'u1', accessLevel: 'EDIT' }],
    });
    const folder = makeFolder({ grantedGroupIds: [], grantedUserIds: [] });
    expect(canEditPage(groupAdmin, page, folder)).toBe(true);
  });
});
