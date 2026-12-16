import axios from 'axios';
import type { AxiosError } from 'axios';
import type { FolderTree, MoveFolderPayload, MoveWikiEntryPayload, CreateFolderPayload, WikiEntry } from '../types/wiki';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000';

export class PermissionError extends Error {
  constructor(message = 'Access denied') {
    super(message);
    this.name = 'PermissionError';
  }
}

const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

/** Called by AuthContext whenever the current user token changes. */
export function setAuthToken(token: string | null) {
  if (token) {
    http.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete http.defaults.headers.common['Authorization'];
  }
}

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 403) {
      return Promise.reject(new PermissionError());
    }
    return Promise.reject(error);
  },
);

export async function getFolderTree(): Promise<FolderTree[]> {
  const { data } = await http.get<FolderTree[]>('/api/v1/folders');
  return data;
}

export async function createFolder(payload: CreateFolderPayload): Promise<FolderTree> {
  const { data } = await http.post<FolderTree>('/api/v1/folders', payload);
  return data;
}

export async function moveFolder(folderId: string, payload: MoveFolderPayload): Promise<FolderTree> {
  const { data } = await http.patch<FolderTree>(`/api/v1/folders/${folderId}/move`, payload);
  return data;
}

export async function moveWikiEntry(entryId: string, payload: MoveWikiEntryPayload): Promise<WikiEntry> {
  const { data } = await http.patch<WikiEntry>(`/api/v1/wiki-entries/${entryId}/move`, payload);
  return data;
}
