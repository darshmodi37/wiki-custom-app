import axios from 'axios';

// Caller identity — temporary stub until JWT auth is wired.
// Set this once after a user logs in; controllers read X-Caller-Id.
// TODO: replace with Bearer JWT token injection when auth story is implemented.
let callerId: string | null = null;

export function setCallerId(id: string) {
  callerId = id;
}

export function getCallerId(): string | null {
  return callerId;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  if (callerId) {
    config.headers['X-Caller-Id'] = callerId;
  }
  return config;
});
