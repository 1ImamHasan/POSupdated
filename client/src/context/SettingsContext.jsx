import { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { getSettings } from '@/features/settings/api/settingsApi';
import defaultSettings from '@/features/settings/hooks/defaultSettings';
import { useAuth } from './useAuth';

const SettingsContext = createContext(null);

export { defaultSettings };

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const { user } = useAuth();
  const fetched = useRef(false);

  useEffect(() => {
    if (!user || fetched.current) return;
    fetched.current = true;
    getSettings()
      .then(data => { if (data) setSettings(s => ({ ...s, ...data })); })
      .catch(() => {});
  }, [user]);

  // Memoized so consumers of useSettingsContext() don't re-render on every
  // SettingsProvider render — only when settings actually changes.
  // setSettings (from useState) and defaultSettings (module-level constant)
  // are already stable references.
  const value = useMemo(
    () => ({ settings, setSettings, defaultSettings }),
    [settings]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  return useContext(SettingsContext);
}
