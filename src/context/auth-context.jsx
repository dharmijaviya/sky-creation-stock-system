import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { stockApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const sessionUser = await stockApi.getSession();
        setUser(sessionUser || null);
      } catch (_err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (credentials) => {
      const result = await stockApi.login(credentials);
      setUser(result);
      return result;
    },
    logout: async () => {
      await stockApi.logout();
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
