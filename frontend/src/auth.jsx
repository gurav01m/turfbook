import { createContext, useContext, useEffect, useState } from 'react';
import api from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('turfbook_token')) return setReady(true);
    api
      .get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem('turfbook_token'))
      .finally(() => setReady(true));
  }, []);

  const signIn = ({ token, user }) => {
    localStorage.setItem('turfbook_token', token);
    setUser(user);
  };
  const signOut = () => {
    localStorage.removeItem('turfbook_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, setUser, ready, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export const homeFor = (role) => ({ admin: '/admin', owner: '/owner', user: '/turfs' })[role] || '/';
