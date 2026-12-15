import { createContext, useContext, useEffect, useState } from 'react';
import { api, token } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token.get()));

  // Restore the session after a page refresh
  useEffect(() => {
    if (!token.get()) return;
    api('me')
      .then(setUser)
      .catch((e) => e.status === 401 && token.clear())
      .finally(() => setLoading(false));
  }, []);

  /** mode is "login" or "register" */
  const signIn = async (mode, form) => {
    const data = await api(mode, { method: 'POST', body: form });
    token.set(data.token);
    setUser(data.user);
  };

  const signOut = async () => {
    await api('logout', { method: 'POST' }).catch(() => {});
    token.clear();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}
