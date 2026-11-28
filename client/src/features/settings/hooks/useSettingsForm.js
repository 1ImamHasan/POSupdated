import { useCallback, useState } from 'react';
import { saveSettings } from '@/features/settings/api/settingsApi';
import { useSettingsContext } from '@/context/SettingsContext';
import { getErrorMessage, logError } from '@/utils/error';
import defaultSettings from './defaultSettings';

export default function useSettingsForm(form, setForm) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [error, setError]   = useState('');
  const { setSettings } = useSettingsContext();

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }, [setForm]);

  const onLogoChange = useCallback((logoUrl) => {
    setForm(prev => ({ ...prev, logoUrl }));
    setSettings(prev => ({ ...prev, logoUrl }));
  }, [setForm, setSettings]);

  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res    = await saveSettings(form);
      const merged = { ...defaultSettings, ...res, logoUrl: form.logoUrl };
      setForm(merged);
      setSettings(merged);
      flashSaved();
    } catch (err) {
      logError('useSettingsForm.handleSubmit', err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }, [form, setForm, setSettings]);

  const handleReset = useCallback(async () => {
    setSaving(true);
    setError('');
    try {
      const res    = await saveSettings(defaultSettings);
      const merged = { ...defaultSettings, ...res, logoUrl: form.logoUrl };
      setForm(merged);
      setSettings(merged);
      flashSaved();
    } catch (err) {
      logError('useSettingsForm.handleReset', err);
      setError(getErrorMessage(err));
      setForm(prev => ({ ...defaultSettings, logoUrl: prev.logoUrl }));
    } finally {
      setSaving(false);
    }
  }, [form.logoUrl, setForm, setSettings]);

  return { saving, saved, error, handleChange, handleSubmit, handleReset, onLogoChange };
}
