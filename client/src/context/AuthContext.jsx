import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../services/api';
import { logError } from '../utils/error';

export const AuthContext = createContext(null);

let _accessToken = null;
export function getAccessToken()      { return _accessToken; }
export function setAccessToken(token) { _accessToken = token; }
export function clearAccessToken()    { _accessToken = null; }

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshPromise        = useRef(null);

  const silentRefresh = useCallback(() => {
    if (refreshPromise.current) return refreshPromise.current;
    refreshPromise.current = axios
      .post(`${API_URL}/auth/refresh`, {}, { withCredentials: true })
      .then(res => {
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        return res.data;
      })
      .finally(() => { refreshPromise.current = null; });
    return refreshPromise.current;
  }, []);

  useEffect(() => {
    silentRefresh()
      .then(({ user }) => setUser(user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [silentRefresh]);

  const login = useCallback(async (email, password) => {
    const res = await axios.post(
      `${API_URL}/auth/login`,
      { email, password },
      { withCredentials: true }
    );
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      logError('AuthContext.logout', err);
    } finally {
      clearAccessToken();
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  // Memoized so consumers of useAuth() don't re-render on every AuthProvider
  // render — only when user/loading actually change. login/logout/silentRefresh
  // are already stable (useCallback with empty deps).
  const value = useMemo(
    () => ({ user, loading, login, logout, silentRefresh }),
    [user, loading, login, logout, silentRefresh]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
