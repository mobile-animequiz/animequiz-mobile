import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { login as authenticate, logout as clearSession, register as createAccount, signInWithProvider } from '../services/authService';
import { setUnauthorizedHandler } from '../services/apiClient';
import { clearAccessToken, getAccessToken } from '../services/authStorage';
import { getCurrentUser as fetchCurrentUser } from '../services/userService';
import { useGuest } from './GuestContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { active: guestActive, isReady, setActive: setGuestActive } = useGuest();
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isUserLoading, setIsUserLoading] = useState(false);
  const [sessionError, setSessionError] = useState(null);
  const [restoreGeneration, setRestoreGeneration] = useState(0);
  const activeTokenRef = useRef(null);
  const enteringGuestRef = useRef(false);

  const invalidateSession = useCallback(async (rejectedToken) => {
    // A delayed 401 from a previous session must not log out a newer session.
    if (!activeTokenRef.current || activeTokenRef.current !== rejectedToken) return;
    activeTokenRef.current = null;
    setToken(null);
    setUser(null);
    try {
      await clearAccessToken();
    } catch {
      // The client no longer considers this session authenticated.
    }
  }, []);

  useEffect(() => setUnauthorizedHandler(invalidateSession), [invalidateSession]);

  useEffect(() => {
    if (!isReady || guestActive) return;
    let isMounted = true;

    async function restoreSession() {
      let savedToken;
      try {
        if (activeTokenRef.current) return;
        savedToken = await getAccessToken();
        if (!isMounted || enteringGuestRef.current || activeTokenRef.current || !savedToken) return;

        const currentUser = await fetchCurrentUser({ headers: { Authorization: `Bearer ${savedToken}` } });
        if (!isMounted || enteringGuestRef.current || activeTokenRef.current) return;
        if (!currentUser?.id) {
          await clearAccessToken();
          throw new Error('A API não retornou um usuário válido.');
        }
        activeTokenRef.current = savedToken;
        setUser(currentUser);
        setToken(savedToken);
      } catch (failure) {
        if (isMounted && !enteringGuestRef.current && !activeTokenRef.current) {
          if (failure?.status === 401 && savedToken && await getAccessToken().catch(() => null) === savedToken && !activeTokenRef.current) {
            await clearAccessToken().catch(() => {});
          }
          setSessionError(failure?.message ?? null);
        }
      }
    }

    restoreSession();
    return () => { isMounted = false; };
  }, [guestActive, isReady, restoreGeneration]);

  const retryRestore = useCallback(() => {
    setSessionError(null);
    setRestoreGeneration((value) => value + 1);
  }, []);

  const enterGuest = useCallback(async () => {
    enteringGuestRef.current = true;
    try {
      await setGuestActive(true);
      activeTokenRef.current = null;
      setToken(null);
      setUser(null);
      setSessionError(null);
    } finally {
      enteringGuestRef.current = false;
    }
  }, [setGuestActive]);

  const refreshCurrentUser = useCallback(async () => {
    const requestToken = activeTokenRef.current;
    setIsUserLoading(true);
    try {
      const currentUser = await fetchCurrentUser({ headers: { Authorization: `Bearer ${requestToken}` } });
      if (!currentUser?.id) {
        await invalidateSession(requestToken);
        throw new Error('A API não retornou um usuário válido.');
      }
      if (activeTokenRef.current !== requestToken) return null;
      setUser(currentUser);
      return currentUser;
    } finally {
      setIsUserLoading(false);
    }
  }, [invalidateSession]);

  const activateSession = useCallback(async (session) => {
    setSessionError(null);
    activeTokenRef.current = session.token;
    if (guestActive) {
      try {
        await setGuestActive(false);
      } catch (error) {
        await invalidateSession(session.token);
        throw error;
      }
    }
    setToken(session.token);
    setUser(session.user);
    try {
      await refreshCurrentUser();
    } catch (error) {
      if (error?.status === 401 || error?.status === 404 || !activeTokenRef.current) throw error;
      // A newly issued JWT remains usable during temporary network failures.
    }
    return session;
  }, [guestActive, invalidateSession, refreshCurrentUser, setGuestActive]);

  const signIn = useCallback(async (credentials) => {
    const session = await authenticate(credentials);
    return activateSession(session);
  }, [activateSession]);

  const signUp = useCallback(async (data) => {
    const session = await createAccount(data);
    return activateSession(session);
  }, [activateSession]);

  const signInWithGoogle = useCallback(async () => {
    const session = await signInWithProvider('google');
    return session ? activateSession(session) : null;
  }, [activateSession]);

  const signOut = useCallback(async () => {
    await clearSession();
    activeTokenRef.current = null;
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    isReady,
    isUserLoading,
    sessionError,
    retryRestore,
    enterGuest,
    isGuest: guestActive && !token,
    isAuthenticated: Boolean(token && user),
    refreshCurrentUser,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
  }), [token, user, isReady, isUserLoading, sessionError, retryRestore, enterGuest, guestActive, refreshCurrentUser, signIn, signUp, signInWithGoogle, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  return context;
}
