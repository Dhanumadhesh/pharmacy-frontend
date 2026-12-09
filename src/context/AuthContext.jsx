import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authService.getToken()) {
      setReady(true);
      return;
    }
    let active = true;
    authService.currentUser()
      .then((user) => { if (active) setAccount(user); })
      .catch(() => {
        if (active) {
          authService.clearToken();
          setAccount(null);
        }
      })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    account,
    role: account?.role ?? null,
    userId: account?.id ?? null,
    ready,
    register: (details) => authService.register(details),
    login: async (email, password) => {
      const user = await authService.login(email, password);
      setAccount(user);
      return user;
    },
    signOut: async () => {
      try { await authService.logout(); }
      finally { setAccount(null); }
    },
    clearSession: () => {
      authService.clearToken();
      setAccount(null);
    },
    updateAccount: (user) => setAccount((current) => ({ ...current, ...user })),
  }), [account, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
