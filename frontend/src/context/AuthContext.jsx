import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './useAuth';
import { apiFetch, TOKEN_KEY, USER_KEY, UNAUTHORIZED_EVENT } from '../lib/api';

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const persistSession = (token, user) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    // Storage unavailable (private mode etc.) - session lives in memory only
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    setUser(null);
    persistSession(null, null);
  }, []);

  // Any 401 from the API (expired/invalid token) ends the session.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  // Refresh permissions once on load so role changes made by an admin take effect.
  useEffect(() => {
    if (!readStoredUser()) return;
    const controller = new AbortController();
    apiFetch('/api/auth/me', { signal: controller.signal })
      .then(({ data }) => {
        setUser(data.user);
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        } catch {
          // ignore storage errors
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const authenticate = useCallback(async (path, body) => {
    setLoading(true);
    try {
      const { data } = await apiFetch(path, { method: 'POST', body });
      persistSession(data.token, data.user);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    (email, password) => authenticate('/api/auth/login', { email, password }),
    [authenticate]
  );

  const register = useCallback(
    (name, email, password, role = 'analyst') =>
      authenticate('/api/auth/register', { name, email, password, role }),
    [authenticate]
  );

  const can = useCallback(
    (permission) => !!user && (user.role === 'admin' || !!(user.permissions && user.permissions[permission])),
    [user]
  );

  const value = useMemo(
    () => ({ user, loading, login, register, logout, can, isAuthenticated: !!user }),
    [user, loading, login, register, logout, can]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
