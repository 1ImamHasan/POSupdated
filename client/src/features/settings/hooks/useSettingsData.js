import { useCallback, useEffect, useState } from 'react';
import { getSettings } from '@/features/settings/api/settingsApi';
import { logError } from '@/utils/error';
import { useSettingsContext } from '@/context/SettingsContext';
import defaultSettings from './defaultSettings';

export default function useSettingsData() {
  const [form, setForm]       = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const { setSettings }       = useSettingsContext();

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data   = await getSettings();
      const merged = { ...defaultSettings, ...data, logoUrl: data?.logoUrl || '' };
      setForm(merged);
      setSettings(merged);
    } catch (err) {
      logError('useSettingsData.loadSettings', err);
      // Backend is the single source of truth — on failure, fall back to
      // in-memory defaults rather than any locally cached copy.
      setForm(defaultSettings);
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  }, [setSettings]);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  return { form, setForm, loading };
}
