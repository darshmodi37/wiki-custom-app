import React, { createContext, useContext, useEffect, useState } from 'react';
import type { CurrentUser } from '../types/auth';
import { setAuthToken } from '../api/apiClient';

interface AuthContextValue {
  user: CurrentUser | null;
  /** Call with a decoded JWT payload to log in; pass null to log out. */
  setUser: (user: CurrentUser | null) => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  setUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<CurrentUser | null>(null);

  function setUser(next: CurrentUser | null) {
    setUserState(next);
    setAuthToken(next?.token ?? null);
  }

  // Sync token whenever user changes (covers cold-start restore from secure storage).
  useEffect(() => {
    setAuthToken(user?.token ?? null);
  }, [user]);

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
