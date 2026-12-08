import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { appendGuestAttempt, createGuestStore, getGuestStats } from '../services/guestStore';

const GuestContext = createContext(null);
const store = createGuestStore(AsyncStorage);
const empty = { active: false, settings: {}, favoriteIds: [], history: [] };

export function GuestProvider({ children }) {
  const [data, setData] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    store.read().then((saved) => {
      if (mounted) setData(saved);
    }).catch(() => {
      // Keep the entry screen available and let the next storage operation retry.
    }).finally(() => {
      if (mounted) setIsReady(true);
    });
    return () => { mounted = false; };
  }, []);

  const update = useCallback(async (change) => {
    const saved = await store.update(change);
    setData(saved);
    return saved;
  }, []);

  const setActive = useCallback((active) => update((data) => ({ ...data, active })), [update]);
  const updateSettings = useCallback(async (settings) => {
    const saved = await update((data) => ({ ...data, settings: { ...data.settings, ...settings } }));
    return saved.settings;
  }, [update]);
  const toggleFavorite = useCallback((id) => update((data) => ({
    ...data,
    favoriteIds: data.favoriteIds.includes(id)
      ? data.favoriteIds.filter((item) => item !== id)
      : [...data.favoriteIds, id],
  })), [update]);
  const recordAttempt = useCallback((result) => update((data) => appendGuestAttempt(data, result)), [update]);

  const guest = data ?? empty;
  const stats = useMemo(() => getGuestStats(guest.history), [guest.history]);
  return (
    <GuestContext.Provider value={{ ...guest, isReady, stats, setActive, updateSettings, toggleFavorite, recordAttempt }}>
      {children}
    </GuestContext.Provider>
  );
}

export function useGuest() {
  const guest = useContext(GuestContext);
  if (!guest) throw new Error('GuestProvider ausente');
  return guest;
}
